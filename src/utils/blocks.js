let fallbackIdCounter = 0;

export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  fallbackIdCounter += 1;
  return `${prefix}_${Date.now()}_${fallbackIdCounter}`;
}

export const BLOCK_CATEGORIES = [
  {
    id: 'motion',
    label: 'Motion',
    accentBg: 'bg-blue-500',
    accentBorder: 'border-blue-600',
    dotColor: 'bg-blue-500',
    pillBg: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    id: 'looks',
    label: 'Looks',
    accentBg: 'bg-purple-500',
    accentBorder: 'border-purple-600',
    dotColor: 'bg-purple-500',
    pillBg: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  {
    id: 'control',
    label: 'Control',
    accentBg: 'bg-amber-500',
    accentBorder: 'border-amber-600',
    dotColor: 'bg-amber-500',
    pillBg: 'bg-amber-50 text-amber-700 border-amber-200',
  },
];

export const BLOCK_DEFINITIONS = {
  move: {
    type: 'move',
    category: 'motion',
    defaultParams: { steps: 10 },
  },
  turn: {
    type: 'turn',
    category: 'motion',
    defaultParams: { degrees: 15 },
  },
  goto: {
    type: 'goto',
    category: 'motion',
    defaultParams: { x: 0, y: 0 },
  },
  say: {
    type: 'say',
    category: 'looks',
    defaultParams: { text: 'Hello!', seconds: 2 },
  },
  think: {
    type: 'think',
    category: 'looks',
    defaultParams: { text: 'Hmm...', seconds: 2 },
  },
  repeat: {
    type: 'repeat',
    category: 'control',
    defaultParams: { count: 10 },
  },
};

export const PALETTE_BLOCK_TYPES = ['move', 'turn', 'goto', 'say', 'think', 'repeat'];

export function createBlock(type, overrideParams = {}) {
  const def = BLOCK_DEFINITIONS[type];
  if (!def) {
    throw new Error(`Unknown block type: ${type}`);
  }
  return {
    id: generateId('blk'),
    type: def.type,
    category: def.category,
    params: { ...def.defaultParams, ...overrideParams },
  };
}

export function cloneBlocks(blocks) {
  return blocks.map((block) => ({
    ...block,
    params: { ...block.params },
  }));
}

export function expandBlockSequence(blocks, depth = 0) {
  if (!blocks || blocks.length === 0 || depth > 4) return [];

  const repeatIndex = blocks.findIndex((b) => b.type === 'repeat');
  if (repeatIndex === -1) {
    return blocks.map((block) => ({ block, sourceId: block.id }));
  }

  const repeatBlock = blocks[repeatIndex];
  const rawCount = Number(repeatBlock.params.count);
  const count = Number.isFinite(rawCount) ? Math.max(0, Math.min(500, Math.floor(rawCount))) : 0;

  if (repeatIndex === 0) {
    const body = expandBlockSequence(blocks.slice(1), depth + 1);
    const expanded = [];
    for (let i = 0; i < count; i += 1) {
      expanded.push(...body);
    }
    return expanded;
  }

  const body = blocks.slice(0, repeatIndex).map((block) => ({ block, sourceId: block.id }));
  const expanded = [];
  for (let i = 0; i < count; i += 1) {
    expanded.push(...body);
  }
  const tail = expandBlockSequence(blocks.slice(repeatIndex + 1), depth + 1);
  return [...expanded, ...tail];
}
