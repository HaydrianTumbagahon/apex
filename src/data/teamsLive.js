import snapshot from './generated/f1-2026.json';
import { teams as baseTeams } from './teams';

const TEAM_CONSTRUCTOR_IDS = {
  mercedes: 'mercedes',
  ferrari: 'ferrari',
  mclaren: 'mclaren',
  'red-bull-racing': 'red_bull',
  'racing-bulls': 'rb',
  'aston-martin': 'aston_martin',
  alpine: 'alpine',
  williams: 'williams',
  haas: 'haas',
  audi: 'audi',
  cadillac: 'cadillac',
};

function stripDiacritics(value) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

function latestList(lists, listKey) {
  const latest = lists.reduce((current, candidate) => {
    const candidateRound = Number(candidate.round);
    const currentRound = current ? Number(current.round) : -1;
    return Number.isFinite(candidateRound) && candidateRound > currentRound
      ? candidate
      : current;
  }, null);

  return latest?.[listKey] ?? [];
}

function ordinal(position) {
  const number = Number(position);
  if (!Number.isFinite(number)) return String(position);

  const mod100 = number % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${number}th`;

  switch (number % 10) {
    case 1:
      return `${number}st`;
    case 2:
      return `${number}nd`;
    case 3:
      return `${number}rd`;
    default:
      return `${number}th`;
  }
}

function fullDriverName(driver) {
  return `${driver.givenName ?? ''} ${driver.familyName ?? ''}`.trim();
}

function isFinishStatus(status) {
  return status === 'Finished' || /^\+\d+ Lap(s?)$/.test(status);
}

const constructorStandings = latestList(
  snapshot.constructorStandings,
  'ConstructorStandings',
);
const driverStandings = latestList(snapshot.driverStandings, 'DriverStandings');

const constructorStandingById = new Map(
  constructorStandings.map((entry) => [entry.Constructor.constructorId, entry]),
);
const driverStandingById = new Map(
  driverStandings.map((entry) => [entry.Driver.driverId, entry]),
);

const snapshotDrivers = snapshot.drivers ?? [];

function matchDriver(staticDriver) {
  if (staticDriver.name === 'Kimi Antonelli') return 'antonelli';
  if (staticDriver.name === 'Max Verstappen') return 'max_verstappen';

  const staticName = stripDiacritics(staticDriver.name);
  const staticParts = staticName.split(/\s+/).filter(Boolean);
  const familyName = staticParts.at(-1);

  const familyMatches = snapshotDrivers.filter(
    (snapshotDriver) =>
      stripDiacritics(snapshotDriver.familyName) === familyName,
  );

  if (familyMatches.length === 1) return familyMatches[0].driverId;
  if (familyMatches.length > 1) {
    const initial = staticParts[0]?.[0];
    const initialMatch = familyMatches.find(
      (snapshotDriver) =>
        stripDiacritics(snapshotDriver.givenName)[0] === initial,
    );
    return initialMatch?.driverId;
  }

  return undefined;
}

const resultRows = snapshot.results.flatMap((race) =>
  (race.results ?? []).map((row) => ({ ...row, circuitId: race.circuitId })),
);

export const teams = baseTeams.map((team) => {
  const constructorId = TEAM_CONSTRUCTOR_IDS[team.slug];
  const constructorEntry = constructorId
    ? constructorStandingById.get(constructorId)
    : undefined;

  let standing = { ...team.standing };
  let nationality;
  if (constructorEntry) {
    standing = {
      position: ordinal(constructorEntry.position),
      points: Number(constructorEntry.points),
      wins: Number(constructorEntry.wins),
    };
    nationality = constructorEntry.Constructor.nationality;
  }

  const teamPodiums = constructorId
    ? resultRows.filter(
        (row) =>
          row.Constructor?.constructorId === constructorId &&
          Number(row.position) >= 1 &&
          Number(row.position) <= 3,
      ).length
    : undefined;
  const teamFastestLaps = constructorId
    ? resultRows.filter(
        (row) =>
          row.Constructor?.constructorId === constructorId &&
          row.FastestLap?.rank === '1',
      ).length
    : undefined;

  const drivers = team.drivers.map((baseDriver) => {
    const driverId = matchDriver(baseDriver);
    const standingEntry = driverId
      ? driverStandingById.get(driverId)
      : undefined;
    const standingDriver = standingEntry?.Driver;
    const driverRows = driverId
      ? resultRows.filter((row) => row.Driver?.driverId === driverId)
      : [];

    const mergedDriver = { ...baseDriver };
    if (standingEntry) {
      mergedDriver.points = Number(standingEntry.points);
      mergedDriver.wins = Number(standingEntry.wins);
    }

    if (standingDriver?.nationality) {
      mergedDriver.nationality = standingDriver.nationality;
    }

    const podiums = driverRows.filter((row) => {
      const position = Number(row.position);
      return Number.isFinite(position) && position >= 1 && position <= 3;
    }).length;
    mergedDriver.podiums = podiums;

    const poles = driverRows.filter((row) => row.grid === '1').length;
    mergedDriver.poles = poles;

    if (driverId) {
      mergedDriver.fastestLaps = driverRows.filter(
        (row) => row.FastestLap?.rank === '1',
      ).length;
    }

    const finishPositions = driverRows
      .filter((row) => isFinishStatus(row.status))
      .map((row) => Number(row.position))
      .filter((position) => Number.isFinite(position));
    if (finishPositions.length > 0) {
      mergedDriver.bestFinish = Math.min(...finishPositions);
    }

    return mergedDriver;
  });

  const mergedTeam = { ...team, standing, drivers };
  if (nationality) mergedTeam.nationality = nationality;
  if (teamPodiums !== undefined) mergedTeam.podiums = teamPodiums;
  if (teamFastestLaps !== undefined) mergedTeam.fastestLaps = teamFastestLaps;

  return mergedTeam;
});
