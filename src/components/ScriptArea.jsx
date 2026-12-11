import { useRef, useState } from 'react';
import { Code2, Layers, Trash2 } from 'lucide-react';
import { createBlock } from '../utils/blocks';
import { BlockCard } from './BlockCard';
import { SpriteAvatar } from './SpriteAvatar';

export function ScriptArea({
  sprite,
  isPlaying,
  activeBlockId,
  onAddBlock,
  onReorderBlocks,
  onUpdateBlockParams,
  onRemoveBlock,
  onClearBlocks,
}) {
  const [dropIndex, setDropIndex] = useState(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const containerRef = useRef(null);
  const itemRefs = useRef([]);

  if (!sprite) {
    return (
      <main className="flex flex-1 items-center justify-center bg-slate-50 text-slate-400">
        Select or create a sprite to edit its script.
      </main>
    );
  }

  const computeDropIndex = (clientY) => {
    const count = sprite.blocks.length;
    for (let i = 0; i < count; i += 1) {
      const el = itemRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (clientY < rect.top + rect.height / 2) {
        return i;
      }
    }
    return count;
  };

  const handleDragOver = (e) => {
    if (isPlaying) return;
    e.preventDefault();
    setIsDraggingOver(true);
    setDropIndex(computeDropIndex(e.clientY));
  };

  const handleDrop = (e) => {
    if (isPlaying) return;
    e.preventDefault();
    e.stopPropagation();

    const targetIndex = computeDropIndex(e.clientY);
    setDropIndex(null);
    setIsDraggingOver(false);

    const raw =
      e.dataTransfer.getData('application/json') ||
      e.dataTransfer.getData('text/plain');
    if (!raw) return;

    try {
      const payload = JSON.parse(raw);
      if (payload.source === 'palette') {
        const newBlock = createBlock(payload.type, payload.params || {});
        onAddBlock(sprite.id, newBlock, targetIndex);
      } else if (payload.source === 'script' && payload.spriteId === sprite.id) {
        onReorderBlocks(sprite.id, payload.index, targetIndex);
      }
    } catch {
      // Ignore malformed drag payloads from outside the app.
    }
  };

  const handleDragLeave = (e) => {
    if (!e.relatedTarget || !containerRef.current?.contains(e.relatedTarget)) {
      setDropIndex(null);
      setIsDraggingOver(false);
    }
  };

  const handleBlockDragStart = (e, index) => {
    if (isPlaying) {
      e.preventDefault();
      return;
    }
    const serialized = JSON.stringify({
      source: 'script',
      spriteId: sprite.id,
      index,
    });
    e.dataTransfer.setData('application/json', serialized);
    e.dataTransfer.setData('text/plain', serialized);
    e.dataTransfer.effectAllowed = 'copyMove';
  };

  return (
    <main className="flex min-h-[280px] min-w-0 flex-1 flex-col bg-slate-50">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
            <SpriteAvatar avatar={sprite.avatar} size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-800">
                {sprite.name}&apos;s Script
              </h2>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                {sprite.blocks.length} {sprite.blocks.length === 1 ? 'block' : 'blocks'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {isPlaying
                ? 'Executing live — collisions swap active scripts automatically'
                : 'Drag blocks here to build or reorder this sprite’s animation'}
            </p>
          </div>
        </div>

        {sprite.blocks.length > 0 && (
          <button
            type="button"
            onClick={() => onClearBlocks(sprite.id)}
            disabled={isPlaying}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      <div
        ref={containerRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`script-grid-bg relative flex-1 overflow-y-auto p-6 transition-colors ${
          isDraggingOver ? 'ring-2 ring-inset ring-blue-400/70 bg-blue-50/30' : ''
        }`}
      >
        {sprite.blocks.length === 0 ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300/80 bg-white/60 p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
              <Code2 className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700">
              No blocks in {sprite.name}&apos;s script yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-400">
              Drag Motion, Looks, or Control blocks from the left palette and drop them here.
            </p>
          </div>
        ) : (
          <div className="mx-auto flex max-w-md flex-col gap-1.5 pb-12">
            {sprite.blocks.map((block, index) => (
              <div
                key={block.id}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                className="relative"
              >
                {dropIndex === index && (
                  <div className="mb-1.5 h-1 rounded-full bg-blue-500 shadow-sm shadow-blue-500/40" />
                )}

                <BlockCard
                  block={block}
                  mode="script"
                  isActive={isPlaying && activeBlockId === block.id}
                  disabled={isPlaying}
                  onParamChange={(key, val) =>
                    onUpdateBlockParams(sprite.id, block.id, { [key]: val })
                  }
                  onRemove={() => onRemoveBlock(sprite.id, block.id)}
                  onDragStart={(e) => handleBlockDragStart(e, index)}
                  onDragEnd={() => {
                    setDropIndex(null);
                    setIsDraggingOver(false);
                  }}
                />

                {index === sprite.blocks.length - 1 && dropIndex === sprite.blocks.length && (
                  <div className="mt-1.5 h-1 rounded-full bg-blue-500 shadow-sm shadow-blue-500/40" />
                )}
              </div>
            ))}

            <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <Layers className="h-3.5 w-3.5" />
              <span>Drag blocks to reorder • Place Repeat at start or end to loop</span>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
