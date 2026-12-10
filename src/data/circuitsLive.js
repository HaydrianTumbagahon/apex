import snapshot from './generated/f1-2026.json';
import { circuits as baseCircuits } from './circuits.js';

const CIRCUIT_IDS = {
  'albert-park': 'albert_park',
  'circuit-of-the-americas': 'americas',
  'bahrain-international-circuit': 'NONE',
  'baku-city-circuit': 'baku',
  'circuit-de-barcelona-catalunya': 'catalunya',
  hungaroring: 'hungaroring',
  'autodromo-jose-carlos-pace': 'interlagos',
  'jeddah-corniche-circuit': 'jeddah',
  'lusail-international-circuit': 'losail',
  madrid: 'madring',
  'marina-bay-street-circuit': 'marina_bay',
  'miami-international-autodrome': 'miami',
  'circuit-de-monaco': 'monaco',
  'autodromo-nazionale-monza': 'monza',
  'red-bull-ring': 'red_bull_ring',
  'autodromo-hermanos-rodriguez': 'rodriguez',
  'sepang-international-circuit': 'sepang',
  'shanghai-international-circuit': 'shanghai',
  'silverstone-circuit': 'silverstone',
  'circuit-de-spa-francorchamps': 'spa',
  'suzuka-international-racing-course': 'suzuka',
  'las-vegas-strip-circuit': 'vegas',
  'circuit-gilles-villeneuve': 'villeneuve',
  'yas-marina-circuit': 'yas_marina',
  zandvoort: 'zandvoort',
};

function fullDriverName(driver) {
  return `${driver.givenName ?? ''} ${driver.familyName ?? ''}`.trim();
}

function formatDate(dateValue) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateValue);
  if (!match) return dateValue;

  const [, year, month, day] = match;
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${Number(day)} ${monthNames[Number(month) - 1]} ${year}`;
}

const snapshotCircuitById = new Map(
  (snapshot.circuits ?? []).map((circuit) => [circuit.circuitId, circuit]),
);
const scheduleByCircuitId = new Map();
for (const race of snapshot.schedule ?? []) {
  const circuitId = race.Circuit?.circuitId;
  if (circuitId) scheduleByCircuitId.set(circuitId, race);
}
const resultsByCircuitId = new Map();
for (const race of snapshot.results ?? []) {
  if (race.circuitId) resultsByCircuitId.set(race.circuitId, race);
}

export const circuits = baseCircuits.map((baseCircuit) => {
  const circuitId = CIRCUIT_IDS[baseCircuit.id];
  if (!circuitId || circuitId === 'NONE') {
    return {
      ...baseCircuit,
      calendarNote: `This circuit is not on the ${snapshot.season} Formula 1 calendar.`,
    };
  }

  const mergedCircuit = { ...baseCircuit };
  const snapshotCircuit = snapshotCircuitById.get(circuitId);
  if (baseCircuit.country === 'TBA' && snapshotCircuit?.Location?.country) {
    mergedCircuit.country = snapshotCircuit.Location.country;
  }

  const scheduleRace = scheduleByCircuitId.get(circuitId);
  const resultRace = resultsByCircuitId.get(circuitId);
  if (!scheduleRace || !resultRace) {
    return {
      ...mergedCircuit,
      calendarNote: `This circuit is not on the ${snapshot.season} Formula 1 calendar.`,
    };
  }

  const rows = resultRace.results ?? [];
  const winner = rows.find((row) => row.position === '1');
  const pole = rows.find((row) => row.grid === '1');
  const fastestLapRow = rows.find((row) => row.FastestLap?.rank === '1');

  mergedCircuit.round = Number(scheduleRace.round);
  mergedCircuit.date = formatDate(scheduleRace.date);

  if (winner?.Driver) {
    mergedCircuit.winner = fullDriverName(winner.Driver);
  }
  if (winner?.Constructor?.name) {
    mergedCircuit.winnerTeam = winner.Constructor.name;
  }
  if (baseCircuit.laps === 'TBA' && winner?.laps) {
    mergedCircuit.laps = Number(winner.laps);
  }
  if (pole?.Driver) {
    mergedCircuit.pole = fullDriverName(pole.Driver);
  }
  if (fastestLapRow?.Driver && fastestLapRow.FastestLap?.Time?.time) {
    mergedCircuit.fastestLap = `${fullDriverName(fastestLapRow.Driver)} (${fastestLapRow.FastestLap.Time.time})`;
  }

  return mergedCircuit;
});
