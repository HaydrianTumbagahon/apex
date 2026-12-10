import { MODEL_PATH } from '../config.js';

// Optional manual corrections are in scene units and radians: scale, Y rotation,
// and X/Y/Z offsets. All entries start neutral and are tuned only if needed.
export const carModels = [
  {
    id: 'red-bull-racing',
    name: 'Oracle Red Bull Racing',
    logo: '/teams/red-bull-racing.svg',
    model: MODEL_PATH,
    fit: { scale: 1, rotationY: 0, offsetX: 0, offsetY: 0, offsetZ: 0 },
  },
  {
    id: 'audi',
    name: 'Audi',
    logo: '/teams/audi.svg',
    model: '/models/audi/car.glb',
    fit: { scale: 1, rotationY: 0, offsetX: 0, offsetY: 0, offsetZ: 0 },
  },
  {
    id: 'cadillac',
    name: 'Cadillac',
    logo: '/teams/cadillac.svg',
    model: '/models/cadillac/car.glb',
    fit: { scale: 1, rotationY: 0, offsetX: 0, offsetY: 0, offsetZ: 0 },
  },
  {
    id: 'ferrari',
    name: 'Ferrari',
    logo: '/teams/ferrari.svg',
    model: '/models/ferrari/car.glb',
    fit: { scale: 1, rotationY: 0, offsetX: 0, offsetY: 0, offsetZ: 0 },
  },
  {
    id: 'haas',
    name: 'Haas',
    logo: '/teams/haas-f1-team.svg',
    model: '/models/haas/car.glb',
    fit: { scale: 1, rotationY: 0, offsetX: 0, offsetY: 0, offsetZ: 0 },
  },
  {
    id: 'mercedes',
    name: 'Mercedes-AMG Petronas',
    logo: '/teams/mercedes.svg',
    model: '/models/mercedes/car.glb',
    fit: { scale: 1, rotationY: 0, offsetX: 0, offsetY: 0, offsetZ: 0 },
  },
  {
    id: 'williams',
    name: 'Williams',
    logo: '/teams/williams.svg',
    model: '/models/williams/car.glb',
    fit: { scale: 1, rotationY: 0, offsetX: 0, offsetY: 0, offsetZ: 0 },
  },
];
