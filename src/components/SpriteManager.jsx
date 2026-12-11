import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { SPRITE_PRESETS } from '../utils/sprites';
import { SpriteAvatar } from './SpriteAvatar';

export function SpriteManager({
  sprites,
  activeSpriteId,
  isPlaying,
  onSelectSprite,
  onAddSprite,
  onDeleteSprite,
  onUpdateSpriteMeta,
}) {
  const [coordDraft, setCoordDraft] = useState(null);
  const activeSprite = sprites.find((s) => s.id === activeSpriteId) || sprites[0];

  const getCoordValue = (field) => {
    if (!activeSprite) return '';
    if (
      coordDraft &&
      coordDraft.spriteId === activeSprite.id &&
      coordDraft.field === field
    ) {
      return coordDraft.value;
    }
    return String(activeSprite[field]);
  };

  const handleCoordFocus = (field) => () => {
    if (!activeSprite || isPlaying) return;
    setCoordDraft({
      spriteId: activeSprite.id,
      field,
      value: String(activeSprite[field]),
    });
  };

  const handleCoordChange = (field) => (e) => {
    if (!activeSprite || isPlaying) return;
    const raw = e.target.value;
    if (!/^-?\d*(\.\d*)?$/.test(raw)) return;
    setCoordDraft({ spriteId: activeSprite.id, field, value: raw });
    if (raw !== '' && raw !== '-' && raw !== '.' && raw !== '-.' && !raw.endsWith('.')) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) {
        onUpdateSpriteMeta(activeSprite.id, { [field]: parsed });
      }
    }
  };

  const handleCoordBlur = (field) => () => {
    const raw = coordDraft?.value ?? '';
    setCoordDraft(null);
    if (!activeSprite || isPlaying) return;
    if (raw === '' || raw === '-' || raw === '.' || raw === '-.') {
      onUpdateSpriteMeta(activeSprite.id, { [field]: 0 });
    } else {
      const parsed = Number(raw);
      onUpdateSpriteMeta(activeSprite.id, {
        [field]: Number.isFinite(parsed) ? parsed : 0,
      });
    }
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-slate-50/70 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Sprites ({sprites.length})
        </h3>

        <div className="flex flex-wrap items-center gap-1">
          {SPRITE_PRESETS.map((preset) => (
            <button
              key={preset.avatar}
              type="button"
              onClick={() => onAddSprite(preset)}
              disabled={isPlaying}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 shadow-2xs transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-45"
              title={`Add ${preset.name} sprite`}
            >
              <Plus className="h-3 w-3" />
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Active Sprite Properties */}
      {activeSprite && (
        <div className="mb-3 grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs">
          <div className="col-span-5">
            <label className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Name
            </label>
            <input
              type="text"
              value={activeSprite.name}
              disabled={isPlaying}
              onChange={(e) =>
                onUpdateSpriteMeta(activeSprite.id, { name: e.target.value })
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-800 outline-none focus:border-blue-400 focus:bg-white disabled:opacity-60"
            />
          </div>

          <div className="col-span-3">
            <label className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Start X
            </label>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Start X"
              value={getCoordValue('initialX')}
              disabled={isPlaying}
              onFocus={handleCoordFocus('initialX')}
              onChange={handleCoordChange('initialX')}
              onBlur={handleCoordBlur('initialX')}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
              }}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-800 outline-none focus:border-blue-400 focus:bg-white disabled:opacity-60"
            />
          </div>

          <div className="col-span-3">
            <label className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Start Y
            </label>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Start Y"
              value={getCoordValue('initialY')}
              disabled={isPlaying}
              onFocus={handleCoordFocus('initialY')}
              onChange={handleCoordChange('initialY')}
              onBlur={handleCoordBlur('initialY')}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
              }}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-800 outline-none focus:border-blue-400 focus:bg-white disabled:opacity-60"
            />
          </div>

          <div className="col-span-1 flex justify-end pt-3">
            <button
              type="button"
              onClick={() => onDeleteSprite(activeSprite.id)}
              disabled={isPlaying || sprites.length <= 1}
              title={
                sprites.length <= 1
                  ? 'Keep at least one sprite'
                  : `Delete ${activeSprite.name}`
              }
              aria-label={`Delete ${activeSprite.name}`}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Sprite Strip Cards */}
      <div className="flex flex-1 flex-wrap content-start gap-2.5 overflow-y-auto pr-1">
        {sprites.map((sprite) => {
          const isSelected = sprite.id === activeSpriteId;
          return (
            <button
              key={sprite.id}
              type="button"
              onClick={() => onSelectSprite(sprite.id)}
              className={`group relative flex w-[116px] flex-col items-center rounded-xl border p-2.5 text-center transition ${
                isSelected
                  ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-200'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <SpriteAvatar avatar={sprite.avatar} size={38} />
              <span className="mt-1.5 w-full truncate text-xs font-semibold text-slate-800">
                {sprite.name || 'Sprite'}
              </span>
              <span className="mt-0.5 font-mono text-[10px] text-slate-400">
                x:{Math.round(sprite.x)} y:{Math.round(sprite.y)}
              </span>
              <span className="mt-1 rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                {sprite.blocks.length} {sprite.blocks.length === 1 ? 'blk' : 'blks'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
