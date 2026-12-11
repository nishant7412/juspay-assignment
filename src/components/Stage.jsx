import { useRef, useState } from 'react';
import { ArrowLeftRight, Play, RotateCcw, Sparkles } from 'lucide-react';
import { STAGE_HALF_H, STAGE_HALF_W, STAGE_HEIGHT, STAGE_WIDTH } from '../utils/sprites';
import { SpriteAvatar } from './SpriteAvatar';

function SpeechOrThoughtBubble({ bubble, isNearTop }) {
  if (!bubble) return null;

  const isThought = bubble.type === 'think';
  const positionClass = isNearTop ? 'top-full mt-3' : 'bottom-full mb-3';

  return (
    <div
      className={`animate-pop-in pointer-events-none absolute left-1/2 z-30 -translate-x-1/2 ${positionClass}`}
    >
      <div
        className={`relative max-w-[170px] min-w-[64px] border border-slate-200 bg-white px-3 py-1.5 text-center text-xs font-semibold text-slate-800 shadow-lg ${
          isThought ? 'rounded-3xl border-purple-200 shadow-purple-900/10' : 'rounded-2xl shadow-slate-900/10'
        }`}
      >
        <span className="break-words">{bubble.text}</span>

        {isThought ? (
          <div
            className={`absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-0.5 ${
              isNearTop ? '-top-3.5 flex-col-reverse' : '-bottom-3.5'
            }`}
          >
            <span className="h-2 w-2 rounded-full border border-purple-200 bg-white shadow-xs" />
            <span className="h-1.5 w-1.5 rounded-full border border-purple-200 bg-white shadow-xs" />
          </div>
        ) : (
          <div
            className={`absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-slate-200 bg-white ${
              isNearTop
                ? '-top-1.5 border-t border-l'
                : '-bottom-1.5 border-r border-b'
            }`}
          />
        )}
      </div>
    </div>
  );
}

export function Stage({
  sprites,
  activeSpriteId,
  isPlaying,
  collisionEvent,
  onPlay,
  onReset,
  onSelectSprite,
  onMoveSpriteOnStage,
}) {
  const stageRef = useRef(null);
  const [draggingId, setDraggingId] = useState(null);

  const handleSpritePointerDown = (e, sprite) => {
    e.stopPropagation();
    onSelectSprite(sprite.id);
    if (isPlaying || !stageRef.current) return;

    const stageRect = stageRef.current.getBoundingClientRect();
    setDraggingId(sprite.id);

    const onPointerMove = (moveEvent) => {
      const relX = (moveEvent.clientX - stageRect.left) / stageRect.width;
      const relY = (moveEvent.clientY - stageRect.top) / stageRect.height;
      const stageX = Math.round(relX * STAGE_WIDTH - STAGE_HALF_W);
      const stageY = Math.round(STAGE_HALF_H - relY * STAGE_HEIGHT);
      onMoveSpriteOnStage(sprite.id, stageX, stageY);
    };

    const onPointerUp = () => {
      setDraggingId(null);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  return (
    <div className="flex flex-col border-b border-slate-200 bg-white p-4">
      {/* Top Controls */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPlay}
            disabled={isPlaying}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm transition ${
              isPlaying
                ? 'cursor-not-allowed bg-emerald-400'
                : 'bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98]'
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {isPlaying ? 'Running...' : 'Play'}
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 active:scale-[0.98]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="flex items-center gap-2">
          {isPlaying && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-500" />
              Live
            </span>
          )}
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-500">
            480 × 360
          </span>
        </div>
      </div>

      {/* Stage Canvas */}
      <div
        ref={stageRef}
        className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white shadow-inner select-none"
      >
        {/* Subtle Coordinate Grid */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <pattern id="stage-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="0.8"
              />
            </pattern>
          </defs>
          <rect width={STAGE_WIDTH} height={STAGE_HEIGHT} fill="url(#stage-grid)" />
          {/* Center Axes */}
          <line
            x1={STAGE_HALF_W}
            y1="0"
            x2={STAGE_HALF_W}
            y2={STAGE_HEIGHT}
            stroke="#cbd5e1"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <line
            x1="0"
            y1={STAGE_HALF_H}
            x2={STAGE_WIDTH}
            y2={STAGE_HALF_H}
            stroke="#cbd5e1"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
        </svg>

        {/* Axis corner labels */}
        <span className="pointer-events-none absolute top-1.5 left-2 font-mono text-[10px] text-slate-400">
          (-240, 180)
        </span>
        <span className="pointer-events-none absolute right-2 bottom-1.5 font-mono text-[10px] text-slate-400">
          (240, -180)
        </span>
        <span className="pointer-events-none absolute top-1/2 left-1/2 translate-x-1.5 translate-y-1 font-mono text-[10px] text-slate-400/80">
          (0,0)
        </span>

        {/* Collision Swap! Visual Banner */}
        {collisionEvent && (
          <>
            <div
              key={`banner-${collisionEvent.id}`}
              className="animate-pop-in pointer-events-none absolute top-3 left-1/2 z-40 -translate-x-1/2"
            >
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50/95 px-3.5 py-1.5 text-xs font-bold text-amber-800 shadow-md backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>{collisionEvent.label}</span>
                <ArrowLeftRight className="h-3.5 w-3.5 text-amber-600" />
              </div>
            </div>

            <div
              key={`ring-${collisionEvent.id}`}
              style={{
                left: `${((collisionEvent.x + STAGE_HALF_W) / STAGE_WIDTH) * 100}%`,
                top: `${((STAGE_HALF_H - collisionEvent.y) / STAGE_HEIGHT) * 100}%`,
              }}
              className="animate-collision-ring pointer-events-none absolute z-20 h-16 w-16 rounded-full border-4 border-amber-400 bg-amber-300/20"
            />
          </>
        )}

        {/* Sprites */}
        {sprites.map((sprite) => {
          const leftPct = ((sprite.x + STAGE_HALF_W) / STAGE_WIDTH) * 100;
          const topPct = ((STAGE_HALF_H - sprite.y) / STAGE_HEIGHT) * 100;
          const isSelected = sprite.id === activeSpriteId;
          const isBeingDragged = draggingId === sprite.id;

          return (
            <div
              key={sprite.id}
              onPointerDown={(e) => handleSpritePointerDown(e, sprite)}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                isPlaying && !isBeingDragged
                  ? 'transition-[left,top] duration-[58ms] ease-linear'
                  : ''
              } ${isPlaying ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'} ${
                isSelected ? 'z-20' : 'z-10'
              }`}
              title={`${sprite.name} (${Math.round(sprite.x)}, ${Math.round(sprite.y)})`}
            >
              <SpeechOrThoughtBubble
                bubble={sprite.bubble}
                isNearTop={sprite.y > 95}
              />

              <div
                style={{ transform: `rotate(${sprite.angle}deg)` }}
                className={`rounded-full p-1 transition-transform duration-[58ms] ease-linear ${
                  isSelected && !isPlaying
                    ? 'ring-2 ring-blue-400/70 ring-offset-2 ring-offset-transparent'
                    : ''
                }`}
              >
                <SpriteAvatar avatar={sprite.avatar} size={52} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
