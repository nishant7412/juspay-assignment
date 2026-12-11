import { useState } from 'react';
import { Blocks } from 'lucide-react';
import { BLOCK_CATEGORIES, BLOCK_DEFINITIONS, createBlock, PALETTE_BLOCK_TYPES } from '../utils/blocks';
import { BlockCard } from './BlockCard';

function createInitialTemplates() {
  const templates = {};
  PALETTE_BLOCK_TYPES.forEach((type) => {
    templates[type] = {
      id: `palette_${type}`,
      type,
      category: BLOCK_DEFINITIONS[type].category,
      params: { ...BLOCK_DEFINITIONS[type].defaultParams },
    };
  });
  return templates;
}

export function BlockPalette({ isPlaying, onQuickAddBlock }) {
  const [templates, setTemplates] = useState(createInitialTemplates);

  const handleTemplateParamChange = (type, key, value) => {
    setTemplates((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        params: {
          ...prev[type].params,
          [key]: value,
        },
      },
    }));
  };

  const handleDragStart = (e, type) => {
    const template = templates[type];
    const serialized = JSON.stringify({
      source: 'palette',
      type,
      params: { ...template.params },
    });
    e.dataTransfer.setData('application/json', serialized);
    e.dataTransfer.setData('text/plain', serialized);
    e.dataTransfer.effectAllowed = 'copyMove';
  };

  const handleQuickAdd = (type) => {
    if (isPlaying) return;
    const template = templates[type];
    onQuickAddBlock(createBlock(type, template.params));
  };

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-white lg:w-76 lg:border-r lg:border-b-0 xl:w-80">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <Blocks className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-800">Block Palette</h2>
        </div>
        <span className="text-[11px] font-medium text-slate-400">Drag or + to add</span>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {BLOCK_CATEGORIES.map((cat) => {
          const catTypes = PALETTE_BLOCK_TYPES.filter(
            (type) => BLOCK_DEFINITIONS[type].category === cat.id
          );

          return (
            <section key={cat.id} className="space-y-2.5">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${cat.dotColor}`} />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {cat.label}
                </h3>
              </div>

              <div className="space-y-2">
                {catTypes.map((type) => (
                  <BlockCard
                    key={type}
                    block={templates[type]}
                    mode="palette"
                    disabled={isPlaying}
                    onParamChange={(key, val) => handleTemplateParamChange(type, key, val)}
                    onQuickAdd={() => handleQuickAdd(type)}
                    onDragStart={(e) => handleDragStart(e, type)}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-2.5 text-[11px] leading-relaxed text-slate-500">
        Tip: Drag blocks into the center script area. Colliding sprites automatically swap scripts!
      </div>
    </aside>
  );
}
