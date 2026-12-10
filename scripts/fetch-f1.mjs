import { mkdir, rename, stat, unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import process from 'node:process';

const BASE_URL = 'https://api.jolpi.ca/ergast/f1';
const USER_AGENT = 'apex-f1-site-build-script';
const season = process.argv[2] || '2026';

let previousRequestAt = 0;

function parseRetryAfter(value) {
  if (!value) return null;

  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return seconds * 1000;
  }

  const dateTime = Date.parse(value);
  if (Number.isNaN(dateTime)) return null;
  return Math.max(0, dateTime - Date.now());
}

async function wait(milliseconds) {
  await new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function requestJson(endpoint) {
  for (let attempt = 0; attempt <= 5; attempt += 1) {
    const elapsed = Date.now() - previousRequestAt;
    if (previousRequestAt && elapsed < 400) {
      await wait(400 - elapsed);
    }

    previousRequestAt = Date.now();

    let response;
    try {
      response = await fetch(`${BASE_URL}${endpoint}`, {
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'application/json',
        },
      });
    } catch (error) {
      if (attempt === 5) {
        throw new Error(
          `Request failed for ${endpoint} after 5 retries: ${error instanceof Error ? error.message : String(error)}`,
        );
      }

      await wait(400 * 2 ** attempt);
      continue;
    }

    if (response.ok) {
      try {
        return await response.json();
      } catch (error) {
        throw new Error(
          `Invalid JSON returned by ${endpoint}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }

    const retryable = response.status === 429 || response.status >= 500;
    if (!retryable || attempt === 5) {
      throw new Error(
        `Request failed for ${endpoint}: HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}${attempt === 5 ? ' after 5 retries' : ''}`,
      );
    }

    const retryAfter = parseRetryAfter(response.headers.get('retry-after'));
    const backoff = 400 * 2 ** attempt;
    await wait(retryAfter ?? backoff);
  }

  throw new Error(`Request failed for ${endpoint}: retry limit reached`);
}

function mrData(payload) {
  if (!payload || typeof payload !== 'object' || !payload.MRData) {
    throw new Error('Response does not contain the expected MRData object');
  }
  return payload.MRData;
}

async function fetchArray(endpoint, tableName, arrayName, label) {
  const payload = await requestJson(endpoint);
  const table = mrData(payload)[tableName];
  const values = table?.[arrayName];

  if (!Array.isArray(values) || values.length === 0) {
    console.error(
      `Empty table: ${label} (${endpoint}) returned no ${arrayName}.`,
    );
    process.exitCode = 1;
    return null;
  }

  return values;
}

function compact(value) {
  return JSON.stringify(value);
}

function printIdTable(title, rows) {
  console.log(`\n${title}`);
  if (rows.length === 0) {
    console.log('(empty)');
    return;
  }

  console.log(rows.map((row) => JSON.stringify(row)).join('\n'));
}

async function main() {
  const schedule = await fetchArray(
    `/${season}/races.json?limit=100`,
    'RaceTable',
    'Races',
    'schedule',
  );
  if (!schedule) return;

  const constructorStandings = await fetchArray(
    `/${season}/constructorstandings.json?limit=100`,
    'StandingsTable',
    'StandingsLists',
    'constructor standings',
  );
  if (!constructorStandings) return;

  const driverStandings = await fetchArray(
    `/${season}/driverstandings.json?limit=100`,
    'StandingsTable',
    'StandingsLists',
    'driver standings',
  );
  if (!driverStandings) return;

  const constructors = await fetchArray(
    `/${season}/constructors.json?limit=100`,
    'ConstructorTable',
    'Constructors',
    'constructors',
  );
  if (!constructors) return;

  const drivers = await fetchArray(
    `/${season}/drivers.json?limit=100`,
    'DriverTable',
    'Drivers',
    'drivers',
  );
  if (!drivers) return;

  const circuits = await fetchArray(
    `/${season}/circuits.json?limit=100`,
    'CircuitTable',
    'Circuits',
    'circuits',
  );
  if (!circuits) return;

  const results = [];
  for (const race of schedule) {
    const round = race.round;
    if (round === undefined || round === null || round === '') {
      console.error(
        `Empty table: schedule entry is missing round for race ${race.raceName ?? '(unnamed)'}.`,
      );
      process.exitCode = 1;
      return;
    }

    const raceResults = await fetchArray(
      `/${season}/${round}/results.json?limit=100`,
      'RaceTable',
      'Races',
      `results round ${round}`,
    );
    if (!raceResults) return;

    const raceEntry = raceResults[0];
    const raceResultRows = raceEntry?.Results;
    if (!Array.isArray(raceResultRows) || raceResultRows.length === 0) {
      console.error(
        `Empty table: results (${BASE_URL}/${season}/${round}/results.json) returned no Results.`,
      );
      process.exitCode = 1;
      return;
    }

    results.push({
      round,
      raceName: raceEntry.raceName ?? race.raceName,
      circuitId: raceEntry.Circuit?.circuitId ?? race.Circuit?.circuitId,
      results: raceResultRows,
    });
  }

  const snapshot = {
    season,
    fetchedAt: new Date().toISOString(),
    source: BASE_URL,
    schedule,
    constructorStandings,
    driverStandings,
    constructors,
    drivers,
    circuits,
    results,
  };

  const targetDirectory = path.resolve('src/data/generated');
  const targetPath = path.join(targetDirectory, `f1-${season}.json`);
  await mkdir(targetDirectory, { recursive: true });

  const tempPath = path.join(
    targetDirectory,
    `.${path.basename(targetPath)}.${randomUUID()}.tmp`,
  );
  try {
    await writeFile(tempPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
    await rename(tempPath, targetPath);
  } catch (error) {
    await unlink(tempPath).catch(() => {});
    throw new Error(
      `Could not atomically write ${targetPath}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  const fileStats = await stat(targetPath);
  console.log(`File: ${targetPath}`);
  console.log(`Size: ${fileStats.size} bytes`);
  console.log(
    `Counts: races=${schedule.length}, constructors=${constructors.length}, drivers=${drivers.length}, circuits=${circuits.length}, results rounds=${results.length}`,
  );

  printIdTable(
    'ID TABLE - constructors (constructorId, name)',
    constructors.map((constructor) => ({
      constructorId: constructor.constructorId,
      name: constructor.name,
    })),
  );
  printIdTable(
    'ID TABLE - drivers (driverId, permanentNumber, code, name)',
    drivers.map((driver) => ({
      driverId: driver.driverId,
      permanentNumber: driver.permanentNumber,
      code: driver.code,
      name: `${driver.givenName ?? ''} ${driver.familyName ?? ''}`.trim(),
    })),
  );
  printIdTable(
    'ID TABLE - circuits (circuitId, circuitName, locality, country)',
    circuits.map((circuit) => ({
      circuitId: circuit.circuitId,
      circuitName: circuit.circuitName,
      locality: circuit.Location?.locality,
      country: circuit.Location?.country,
    })),
  );

  console.log(
    `\nConstructorStandings first: ${compact(constructorStandings[0] ?? null)}`,
  );
  console.log(`DriverStandings first: ${compact(driverStandings[0] ?? null)}`);
  console.log(`Schedule first: ${compact(schedule[0] ?? null)}`);
  console.log(`One results row: ${compact(results[0]?.results?.[0] ?? null)}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
