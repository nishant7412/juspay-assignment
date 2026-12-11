import { Sparkles } from 'lucide-react';
import { BlockPalette } from './components/BlockPalette';
import { ScriptArea } from './components/ScriptArea';
import { SpriteManager } from './components/SpriteManager';
import { Stage } from './components/Stage';
import { usePlaygroundEngine } from './hooks/usePlaygroundEngine';

export default function App() {
  const {
    sprites,
    activeSpriteId,
    setActiveSpriteId,
    isPlaying,
    activeBlockIds,
    collisionEvent,
    play,
    reset,
    addBlock,
    reorderBlocks,
    updateBlockParams,
    removeBlock,
    clearSpriteBlocks,
    addSprite,
    deleteSprite,
    updateSpriteMeta,
    moveSpriteOnStage,
  } = usePlaygroundEngine();

  const activeSprite = sprites.find((s) => s.id === activeSpriteId) || sprites[0];

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-800 lg:h-screen lg:overflow-hidden">
      {/* Top Studio Header */}
      <header className="flex h-13 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-amber-500 text-white shadow-xs">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-900">
              ScratchPlay Studio
            </h1>
            <p className="text-[11px] text-slate-400">
              Visual Coding Playground &amp; Collision Swap Engine
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-3 text-xs text-slate-500 sm:flex">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            Motion
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600">
            <span className="h-2 w-2 rounded-full bg-purple-500" />
            Looks
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Control
          </span>
        </div>
      </header>

      {/* Three-Panel Workspace */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row lg:overflow-hidden">
        <BlockPalette
          isPlaying={isPlaying}
          onQuickAddBlock={(block) => {
            if (activeSprite) addBlock(activeSprite.id, block);
          }}
        />

        <ScriptArea
          sprite={activeSprite}
          isPlaying={isPlaying}
          activeBlockId={activeSprite ? activeBlockIds[activeSprite.id] : null}
          onAddBlock={addBlock}
          onReorderBlocks={reorderBlocks}
          onUpdateBlockParams={updateBlockParams}
          onRemoveBlock={removeBlock}
          onClearBlocks={clearSpriteBlocks}
        />

        <section className="flex w-full shrink-0 flex-col border-t border-slate-200 bg-white lg:w-[440px] lg:border-t-0 lg:border-l xl:w-[500px]">
          <Stage
            sprites={sprites}
            activeSpriteId={activeSprite?.id}
            isPlaying={isPlaying}
            collisionEvent={collisionEvent}
            onPlay={play}
            onReset={reset}
            onSelectSprite={setActiveSpriteId}
            onMoveSpriteOnStage={moveSpriteOnStage}
          />
          <SpriteManager
            sprites={sprites}
            activeSpriteId={activeSprite?.id}
            isPlaying={isPlaying}
            onSelectSprite={setActiveSpriteId}
            onAddSprite={addSprite}
            onDeleteSprite={deleteSprite}
            onUpdateSpriteMeta={updateSpriteMeta}
          />
        </section>
      </div>
    </div>
  );
}
