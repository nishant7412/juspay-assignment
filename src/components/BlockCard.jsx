import { useState } from 'react';
import { GripVertical, Plus, X } from 'lucide-react';

const CATEGORY_THEME = {
  motion: {
    container: 'bg-blue-500 border-blue-600 text-white shadow-blue-900/15',
    input: 'bg-white text-slate-800 focus:ring-blue-200',
    hoverBtn: 'hover:bg-blue-600/80 text-blue-50',
  },
  looks: {
    container: 'bg-purple-500 border-purple-600 text-white shadow-purple-900/15',
    input: 'bg-white text-slate-800 focus:ring-purple-200',
    hoverBtn: 'hover:bg-purple-600/80 text-purple-50',
  },
  control: {
    container: 'bg-amber-500 border-amber-600 text-white shadow-amber-900/15',
    input: 'bg-white text-slate-800 focus:ring-amber-200',
    hoverBtn: 'hover:bg-amber-600/80 text-amber-50',
  },
};

export function BlockCard({
  block,
  mode = 'script',
  isActive = false,
  disabled = false,
  onParamChange,
  onRemove,
  onQuickAdd,
  onDragStart,
  onDragEnd,
}) {
  const [inputFocused, setInputFocused] = useState(false);
  const theme = CATEGORY_THEME[block.category] || CATEGORY_THEME.motion;

  const inputBase = `rounded-full px-2 py-0.5 text-xs font-semibold text-center outline-none focus:ring-2 transition ${theme.input}`;

  const inputProps = {
    onMouseDown: (e) => e.stopPropagation(),
    onFocus: () => setInputFocused(true),
    onBlur: () => setInputFocused(false),
    disabled,
  };

  const handleNumberChange = (key) => (e) => {
    const raw = e.target.value;
    if (!/^-?\d*(\.\d*)?$/.test(raw)) return;
    if (raw === '' || raw === '-' || raw === '.' || raw === '-.' || raw.endsWith('.')) {
      onParamChange?.(key, raw);
      return;
    }
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      onParamChange?.(key, parsed);
    }
  };

  const handleNumberBlur = (key, fallback = 0) => (e) => {
    setInputFocused(false);
    const val = e.target.value;
    const parsed = Number(val);
    if (val === '' || val === '-' || val === '.' || val === '-.' || !Number.isFinite(parsed)) {
      onParamChange?.(key, fallback);
    } else {
      onParamChange?.(key, parsed);
    }
  };

  const renderContent = () => {
    switch (block.type) {
      case 'move':
        return (
          <>
            <span>Move</span>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Move steps"
              value={block.params.steps}
              onChange={handleNumberChange('steps')}
              onBlur={handleNumberBlur('steps', 10)}
              onMouseDown={inputProps.onMouseDown}
              onFocus={inputProps.onFocus}
              disabled={disabled}
              className={`${inputBase} w-12`}
            />
            <span>steps</span>
          </>
        );
      case 'turn':
        return (
          <>
            <span>Turn</span>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Turn degrees"
              value={block.params.degrees}
              onChange={handleNumberChange('degrees')}
              onBlur={handleNumberBlur('degrees', 15)}
              onMouseDown={inputProps.onMouseDown}
              onFocus={inputProps.onFocus}
              disabled={disabled}
              className={`${inputBase} w-12`}
            />
            <span>degrees</span>
          </>
        );
      case 'goto':
        return (
          <>
            <span>Go to x:</span>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Go to x"
              value={block.params.x}
              onChange={handleNumberChange('x')}
              onBlur={handleNumberBlur('x', 0)}
              onMouseDown={inputProps.onMouseDown}
              onFocus={inputProps.onFocus}
              disabled={disabled}
              className={`${inputBase} w-12`}
            />
            <span>y:</span>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Go to y"
              value={block.params.y}
              onChange={handleNumberChange('y')}
              onBlur={handleNumberBlur('y', 0)}
              onMouseDown={inputProps.onMouseDown}
              onFocus={inputProps.onFocus}
              disabled={disabled}
              className={`${inputBase} w-12`}
            />
          </>
        );
      case 'say':
        return (
          <>
            <span>Say</span>
            <input
              type="text"
              aria-label="Say text"
              value={block.params.text}
              onChange={(e) => onParamChange?.('text', e.target.value)}
              {...inputProps}
              className={`${inputBase} w-20 text-left px-2.5`}
            />
            <span>for</span>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Say seconds"
              value={block.params.seconds}
              onChange={handleNumberChange('seconds')}
              onBlur={handleNumberBlur('seconds', 2)}
              onMouseDown={inputProps.onMouseDown}
              onFocus={inputProps.onFocus}
              disabled={disabled}
              className={`${inputBase} w-11`}
            />
            <span>s</span>
          </>
        );
      case 'think':
        return (
          <>
            <span>Think</span>
            <input
              type="text"
              aria-label="Think text"
              value={block.params.text}
              onChange={(e) => onParamChange?.('text', e.target.value)}
              {...inputProps}
              className={`${inputBase} w-20 text-left px-2.5`}
            />
            <span>for</span>
            <input
              type="text"
              inputMode="decimal"
              aria-label="Think seconds"
              value={block.params.seconds}
              onChange={handleNumberChange('seconds')}
              onBlur={handleNumberBlur('seconds', 2)}
              onMouseDown={inputProps.onMouseDown}
              onFocus={inputProps.onFocus}
              disabled={disabled}
              className={`${inputBase} w-11`}
            />
            <span>s</span>
          </>
        );
      case 'repeat':
        return (
          <>
            <span>Repeat</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Repeat count"
              value={block.params.count}
              onChange={handleNumberChange('count')}
              onBlur={handleNumberBlur('count', 10)}
              onMouseDown={inputProps.onMouseDown}
              onFocus={inputProps.onFocus}
              disabled={disabled}
              className={`${inputBase} w-12`}
            />
            <span className="text-[11px] opacity-85">times</span>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div
      draggable={!disabled && !inputFocused}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`group relative flex items-center justify-between gap-2 rounded-xl border-b-4 px-3 py-2 text-[13px] font-medium shadow-sm select-none transition-all ${
        theme.container
      } ${!disabled ? 'cursor-grab active:cursor-grabbing hover:brightness-[1.03]' : 'opacity-95'} ${
        isActive ? 'ring-3 ring-yellow-300 ring-offset-2 scale-[1.015]' : ''
      }`}
    >
      {/* Subtle Scratch-like top notch accent */}
      <div className="pointer-events-none absolute -top-0.5 left-5 h-1.5 w-6 rounded-b-sm bg-black/15" />

      <div className="flex flex-wrap items-center gap-1.5">
        <GripVertical className="h-3.5 w-3.5 shrink-0 opacity-65" />
        {renderContent()}
      </div>

      {mode === 'script' && onRemove && (
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          title="Remove block"
          aria-label="Remove block"
          className={`shrink-0 rounded-md p-1 transition ${theme.hoverBtn} ${
            disabled ? 'opacity-40 cursor-not-allowed' : 'opacity-80 group-hover:opacity-100'
          }`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}

      {mode === 'palette' && onQuickAdd && (
        <button
          type="button"
          onClick={onQuickAdd}
          disabled={disabled}
          title="Add to active sprite"
          aria-label="Add block to script"
          className={`shrink-0 rounded-md p-1 transition ${theme.hoverBtn} ${
            disabled ? 'opacity-40 cursor-not-allowed' : 'opacity-75 group-hover:opacity-100'
          }`}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
