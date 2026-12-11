import { createBlock, generateId } from './blocks';

export const STAGE_WIDTH = 480;
export const STAGE_HEIGHT = 360;
export const STAGE_HALF_W = STAGE_WIDTH / 2;
export const STAGE_HALF_H = STAGE_HEIGHT / 2;
export const SPRITE_BOUND_X = 212;
export const SPRITE_BOUND_Y = 152;
export const COLLISION_SIZE = 46;

export const SPRITE_PRESETS = [
  { avatar: 'cat', name: 'Cat', badgeColor: 'bg-orange-100 text-orange-700' },
  { avatar: 'fox', name: 'Fox', badgeColor: 'bg-amber-100 text-amber-800' },
  { avatar: 'rocket', name: 'Rocket', badgeColor: 'bg-sky-100 text-sky-700' },
  { avatar: 'ball', name: 'Ball', badgeColor: 'bg-emerald-100 text-emerald-700' },
];

export function clampStageCoords(x, y) {
  const clampedX = Math.max(-SPRITE_BOUND_X, Math.min(SPRITE_BOUND_X, x));
  const clampedY = Math.max(-SPRITE_BOUND_Y, Math.min(SPRITE_BOUND_Y, y));
  return {
    x: Math.round(clampedX * 10) / 10,
    y: Math.round(clampedY * 10) / 10,
  };
}

export function spritesOverlap(a, b) {
  return (
    Math.abs(a.x - b.x) < COLLISION_SIZE &&
    Math.abs(a.y - b.y) < COLLISION_SIZE
  );
}

export function createSpriteFromPreset(preset, existingSprites = []) {
  const sameNameCount = existingSprites.filter((s) =>
    s.name.toLowerCase().startsWith(preset.name.toLowerCase())
  ).length;

  const offsetStep = existingSprites.length % 4;
  const startPositions = [
    { x: -120, y: 60 },
    { x: 120, y: 60 },
    { x: -120, y: -70 },
    { x: 120, y: -70 },
  ];
  const pos = startPositions[offsetStep];

  return {
    id: generateId('spr'),
    name: sameNameCount === 0 ? preset.name : `${preset.name} ${sameNameCount + 1}`,
    avatar: preset.avatar,
    x: pos.x,
    y: pos.y,
    initialX: pos.x,
    initialY: pos.y,
    angle: 0,
    bubble: null,
    blocks: [
      createBlock('move', { steps: 10 }),
      createBlock('repeat', { count: 15 }),
    ],
  };
}

export function createInitialSprites() {
  return [
    {
      id: 'sprite_1',
      name: 'Cat',
      avatar: 'cat',
      x: -140,
      y: 0,
      initialX: -140,
      initialY: 0,
      angle: 0,
      bubble: null,
      blocks: [
        createBlock('move', { steps: 10 }),
        createBlock('repeat', { count: 30 }),
      ],
    },
    {
      id: 'sprite_2',
      name: 'Fox',
      avatar: 'fox',
      x: 140,
      y: 0,
      initialX: 140,
      initialY: 0,
      angle: 0,
      bubble: null,
      blocks: [
        createBlock('move', { steps: -10 }),
        createBlock('repeat', { count: 30 }),
      ],
    },
  ];
}
