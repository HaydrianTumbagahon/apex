// theta/phi in degrees. dist and target are in units of car length.
// theta: 0 = in front of the nose, 90 = car's right side, 180 = behind, 270 = car's left side.
// offsetX: how far the car is pushed sideways on screen (+ right, - left), as a share of screen width.
export const shots = [
  { id: 'hero',       theta: 325, phi: 10, dist: 0.96, target: [0, 0.06, 0],        offsetX: 0 },
  { id: 'size',       theta: 270, phi: 78, dist: 1.6,  target: [0, 0, 0],           offsetX: 0.15 },
  { id: 'wheels',     theta: 300, phi: 8,  dist: 0.4,  target: [0.29, 0.06, -0.12], offsetX: -0.2 },
  { id: 'suspension', theta: 335, phi: 26, dist: 0.5,  target: [0.27, 0.08, -0.08], offsetX: 0.18 },
  { id: 'front-wing', theta: 352, phi: 12, dist: 0.6,  target: [0.43, 0.03, -0.02], offsetX: -0.18 },
  { id: 'cockpit',    theta: 300, phi: 24, dist: 0.55, target: [0.05, 0.12, 0],     offsetX: 0.18 },
  { id: 'power',      theta: 250, phi: 28, dist: 0.6,  target: [-0.12, 0.1, 0],     offsetX: -0.18 },
  { id: 'rear-wing',  theta: 218, phi: 14, dist: 0.6,  target: [-0.42, 0.11, 0],    offsetX: 0.18 },
  { id: 'floor',      theta: 195, phi: 4,  dist: 0.55, target: [-0.3, 0.02, -0.02], offsetX: -0.18 },
  { id: 'end',        theta: 325, phi: 12, dist: 1.2,  target: [0, 0.06, 0],        offsetX: 0 },
];