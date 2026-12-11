import { useCallback, useEffect, useRef, useState } from 'react';
import { cloneBlocks, expandBlockSequence } from '../utils/blocks';
import {
  clampStageCoords,
  createInitialSprites,
  createSpriteFromPreset,
  spritesOverlap,
} from '../utils/sprites';

const STEP_DELAY_MS = 60;
const COLLISION_COOLDOWN_MS = 500;

export function usePlaygroundEngine() {
  const [sprites, setSprites] = useState(() => createInitialSprites());
  const [activeSpriteId, setActiveSpriteId] = useState(() => 'sprite_1');
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBlockIds, setActiveBlockIds] = useState({});
  const [collisionEvent, setCollisionEvent] = useState(null);

  const spritesRef = useRef(sprites);
  const isPlayingRef = useRef(false);
  const globalRunIdRef = useRef(0);
  const spriteTokenRef = useRef(new Map());
  const activeRunnersRef = useRef(new Set());
  const collisionCooldownRef = useRef(new Map());
  const initialScriptsRef = useRef(new Map());
  const waitersRef = useRef(new Map());
  const collisionBannerTimerRef = useRef(null);

  const commitSprites = useCallback((updater) => {
    const next = typeof updater === 'function' ? updater(spritesRef.current) : updater;
    spritesRef.current = next;
    setSprites(next);
    return next;
  }, []);

  const cancelSpriteWaiters = useCallback((spriteId) => {
    const waiter = waitersRef.current.get(spriteId);
    if (waiter) {
      waiter();
      waitersRef.current.delete(spriteId);
    }
  }, []);

  const cancelAllWaiters = useCallback(() => {
    waitersRef.current.forEach((cancel) => cancel());
    waitersRef.current.clear();
  }, []);

  const waitForSprite = useCallback((spriteId, ms) => {
    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (waitersRef.current.get(spriteId) === finish) {
          waitersRef.current.delete(spriteId);
        }
        resolve();
      };
      const timer = setTimeout(finish, ms);
      waitersRef.current.set(spriteId, finish);
    });
  }, []);

  const triggerCollisionBanner = useCallback((a, b) => {
    if (collisionBannerTimerRef.current) {
      clearTimeout(collisionBannerTimerRef.current);
    }
    setCollisionEvent({
      id: Date.now() + Math.random(),
      label: `Collision Swap! (${a.name} ⇄ ${b.name})`,
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
    });
    collisionBannerTimerRef.current = setTimeout(() => {
      setCollisionEvent(null);
    }, 1400);
  }, []);

  const runSpriteRef = useRef(null);

  const checkCollisions = useCallback(
    (runId) => {
      if (runId !== globalRunIdRef.current || !isPlayingRef.current) return;

      const current = spritesRef.current;
      const now = Date.now();
      const swappedIds = new Set();

      for (let i = 0; i < current.length; i += 1) {
        for (let j = i + 1; j < current.length; j += 1) {
          const a = current[i];
          const b = current[j];
          if (swappedIds.has(a.id) || swappedIds.has(b.id)) continue;
          if (!spritesOverlap(a, b)) continue;

          // Pair cooldown prevents repeated back-and-forth swaps while sprites separate.
          const pairKey = a.id < b.id ? `${a.id}::${b.id}` : `${b.id}::${a.id}`;
          const lastSwapAt = collisionCooldownRef.current.get(pairKey) || 0;
          if (now - lastSwapAt < COLLISION_COOLDOWN_MS) continue;

          collisionCooldownRef.current.set(pairKey, now);
          swappedIds.add(a.id);
          swappedIds.add(b.id);

          const aBlocks = cloneBlocks(b.blocks);
          const bBlocks = cloneBlocks(a.blocks);

          commitSprites((prev) =>
            prev.map((sprite) => {
              if (sprite.id === a.id) return { ...sprite, blocks: aBlocks, bubble: null };
              if (sprite.id === b.id) return { ...sprite, blocks: bBlocks, bubble: null };
              return sprite;
            })
          );

          triggerCollisionBanner(a, b);

          [a.id, b.id].forEach((id) => {
            const nextToken = (spriteTokenRef.current.get(id) || 0) + 1;
            spriteTokenRef.current.set(id, nextToken);
            cancelSpriteWaiters(id);
            runSpriteRef.current?.(id, runId, nextToken, true);
          });
        }
      }
    },
    [cancelSpriteWaiters, commitSprites, triggerCollisionBanner]
  );

  const runSprite = useCallback(
    async (spriteId, runId, token, startWithDelay = false) => {
      const runnerKey = `${runId}:${spriteId}:${token}`;
      activeRunnersRef.current.add(runnerKey);

      const isCancelled = () =>
        runId !== globalRunIdRef.current ||
        spriteTokenRef.current.get(spriteId) !== token;

      try {
        if (startWithDelay) {
          await waitForSprite(spriteId, STEP_DELAY_MS);
        }
        if (isCancelled()) return;

        const targetSprite = spritesRef.current.find((s) => s.id === spriteId);
        if (!targetSprite) return;

        const steps = expandBlockSequence(targetSprite.blocks);

        for (const { block, sourceId } of steps) {
          if (isCancelled()) return;

          setActiveBlockIds((prev) => ({ ...prev, [spriteId]: sourceId }));

          if (block.type === 'move') {
            const stepDist = Number(block.params.steps) || 0;
            commitSprites((prev) =>
              prev.map((s) => {
                if (s.id !== spriteId) return s;
                const rad = (s.angle * Math.PI) / 180;
                const nextPos = clampStageCoords(
                  s.x + stepDist * Math.cos(rad),
                  s.y - stepDist * Math.sin(rad)
                );
                return { ...s, x: nextPos.x, y: nextPos.y };
              })
            );
            checkCollisions(runId);
            if (isCancelled()) return;
            await waitForSprite(spriteId, STEP_DELAY_MS);
          } else if (block.type === 'turn') {
            const deg = Number(block.params.degrees) || 0;
            commitSprites((prev) =>
              prev.map((s) =>
                s.id === spriteId ? { ...s, angle: (s.angle + deg) % 360 } : s
              )
            );
            await waitForSprite(spriteId, STEP_DELAY_MS);
          } else if (block.type === 'goto') {
            const targetX = Number(block.params.x) || 0;
            const targetY = Number(block.params.y) || 0;
            const clamped = clampStageCoords(targetX, targetY);
            commitSprites((prev) =>
              prev.map((s) =>
                s.id === spriteId ? { ...s, x: clamped.x, y: clamped.y } : s
              )
            );
            checkCollisions(runId);
            if (isCancelled()) return;
            await waitForSprite(spriteId, STEP_DELAY_MS);
          } else if (block.type === 'say' || block.type === 'think') {
            const text = String(block.params.text ?? '').trim() || '...';
            const rawSec = Number(block.params.seconds);
            const durationMs = Number.isFinite(rawSec)
              ? Math.max(100, Math.min(30000, rawSec * 1000))
              : 2000;

            commitSprites((prev) =>
              prev.map((s) =>
                s.id === spriteId
                  ? { ...s, bubble: { type: block.type, text } }
                  : s
              )
            );
            await waitForSprite(spriteId, durationMs);
            if (isCancelled()) return;
            commitSprites((prev) =>
              prev.map((s) => (s.id === spriteId ? { ...s, bubble: null } : s))
            );
          }
        }
      } finally {
        activeRunnersRef.current.delete(runnerKey);
        if (!isCancelled()) {
          setActiveBlockIds((prev) => ({ ...prev, [spriteId]: null }));
        }
        if (runId === globalRunIdRef.current && activeRunnersRef.current.size === 0) {
          isPlayingRef.current = false;
          setIsPlaying(false);
        }
      }
    },
    [checkCollisions, commitSprites, waitForSprite]
  );

  useEffect(() => {
    runSpriteRef.current = runSprite;
  }, [runSprite]);

  useEffect(() => {
    return () => {
      globalRunIdRef.current += 1;
      cancelAllWaiters();
      if (collisionBannerTimerRef.current) {
        clearTimeout(collisionBannerTimerRef.current);
      }
    };
  }, [cancelAllWaiters]);

  const play = useCallback(() => {
    if (isPlayingRef.current) return;

    const nextRunId = globalRunIdRef.current + 1;
    globalRunIdRef.current = nextRunId;
    activeRunnersRef.current.clear();
    collisionCooldownRef.current.clear();
    cancelAllWaiters();

    // Snapshot scripts at run start so Reset restores pre-collision scripts.
    if (initialScriptsRef.current.size === 0) {
      spritesRef.current.forEach((sprite) => {
        initialScriptsRef.current.set(sprite.id, cloneBlocks(sprite.blocks));
      });
    }

    isPlayingRef.current = true;
    setIsPlaying(true);
    setCollisionEvent(null);
    setActiveBlockIds({});

    spritesRef.current.forEach((sprite) => {
      const nextToken = (spriteTokenRef.current.get(sprite.id) || 0) + 1;
      spriteTokenRef.current.set(sprite.id, nextToken);
      runSprite(sprite.id, nextRunId, nextToken, false);
    });
  }, [cancelAllWaiters, runSprite]);

  const reset = useCallback(() => {
    globalRunIdRef.current += 1;
    isPlayingRef.current = false;
    activeRunnersRef.current.clear();
    collisionCooldownRef.current.clear();
    cancelAllWaiters();
    if (collisionBannerTimerRef.current) {
      clearTimeout(collisionBannerTimerRef.current);
    }

    const savedScripts = initialScriptsRef.current;

    commitSprites((prev) =>
      prev.map((sprite) => {
        const restoredBlocks = savedScripts.has(sprite.id)
          ? cloneBlocks(savedScripts.get(sprite.id))
          : sprite.blocks;
        return {
          ...sprite,
          x: sprite.initialX,
          y: sprite.initialY,
          angle: 0,
          bubble: null,
          blocks: restoredBlocks,
        };
      })
    );

    initialScriptsRef.current = new Map();
    setIsPlaying(false);
    setActiveBlockIds({});
    setCollisionEvent(null);
  }, [cancelAllWaiters, commitSprites]);

  const syncManualScriptEdit = useCallback((spriteId, blocks) => {
    if (!isPlayingRef.current && initialScriptsRef.current.size > 0) {
      initialScriptsRef.current.set(spriteId, cloneBlocks(blocks));
    }
  }, []);

  const addBlock = useCallback(
    (spriteId, block, insertIndex = null) => {
      commitSprites((prev) =>
        prev.map((s) => {
          if (s.id !== spriteId) return s;
          const nextBlocks = [...s.blocks];
          if (insertIndex === null || insertIndex < 0 || insertIndex > nextBlocks.length) {
            nextBlocks.push(block);
          } else {
            nextBlocks.splice(insertIndex, 0, block);
          }
          syncManualScriptEdit(spriteId, nextBlocks);
          return { ...s, blocks: nextBlocks };
        })
      );
    },
    [commitSprites, syncManualScriptEdit]
  );

  const reorderBlocks = useCallback(
    (spriteId, fromIndex, toIndex) => {
      if (fromIndex === toIndex) return;
      commitSprites((prev) =>
        prev.map((s) => {
          if (s.id !== spriteId) return s;
          const nextBlocks = [...s.blocks];
          const [moved] = nextBlocks.splice(fromIndex, 1);
          if (!moved) return s;
          const adjustedIndex = fromIndex < toIndex ? toIndex - 1 : toIndex;
          nextBlocks.splice(Math.max(0, Math.min(nextBlocks.length, adjustedIndex)), 0, moved);
          syncManualScriptEdit(spriteId, nextBlocks);
          return { ...s, blocks: nextBlocks };
        })
      );
    },
    [commitSprites, syncManualScriptEdit]
  );

  const updateBlockParams = useCallback(
    (spriteId, blockId, paramPatch) => {
      commitSprites((prev) =>
        prev.map((s) => {
          if (s.id !== spriteId) return s;
          const nextBlocks = s.blocks.map((b) =>
            b.id === blockId ? { ...b, params: { ...b.params, ...paramPatch } } : b
          );
          syncManualScriptEdit(spriteId, nextBlocks);
          return { ...s, blocks: nextBlocks };
        })
      );
    },
    [commitSprites, syncManualScriptEdit]
  );

  const removeBlock = useCallback(
    (spriteId, blockId) => {
      commitSprites((prev) =>
        prev.map((s) => {
          if (s.id !== spriteId) return s;
          const nextBlocks = s.blocks.filter((b) => b.id !== blockId);
          syncManualScriptEdit(spriteId, nextBlocks);
          return { ...s, blocks: nextBlocks };
        })
      );
    },
    [commitSprites, syncManualScriptEdit]
  );

  const clearSpriteBlocks = useCallback(
    (spriteId) => {
      commitSprites((prev) =>
        prev.map((s) => {
          if (s.id !== spriteId) return s;
          syncManualScriptEdit(spriteId, []);
          return { ...s, blocks: [] };
        })
      );
    },
    [commitSprites, syncManualScriptEdit]
  );

  const addSprite = useCallback(
    (preset) => {
      const newSprite = createSpriteFromPreset(preset, spritesRef.current);
      commitSprites((prev) => [...prev, newSprite]);
      if (initialScriptsRef.current.size > 0) {
        initialScriptsRef.current.set(newSprite.id, cloneBlocks(newSprite.blocks));
      }
      setActiveSpriteId(newSprite.id);
    },
    [commitSprites]
  );

  const deleteSprite = useCallback(
    (spriteId) => {
      if (spritesRef.current.length <= 1) return;
      const next = commitSprites((prev) => prev.filter((s) => s.id !== spriteId));
      initialScriptsRef.current.delete(spriteId);
      if (activeSpriteId === spriteId && next.length > 0) {
        setActiveSpriteId(next[0].id);
      }
    },
    [activeSpriteId, commitSprites]
  );

  const updateSpriteMeta = useCallback(
    (spriteId, patch) => {
      commitSprites((prev) =>
        prev.map((s) => {
          if (s.id !== spriteId) return s;
          const updated = { ...s, ...patch };
          if (!isPlayingRef.current) {
            if (patch.initialX !== undefined || patch.initialY !== undefined) {
              const rawX = updated.initialX === '' ? NaN : Number(updated.initialX);
              const rawY = updated.initialY === '' ? NaN : Number(updated.initialY);
              const clamped = clampStageCoords(
                Number.isFinite(rawX) ? rawX : s.initialX,
                Number.isFinite(rawY) ? rawY : s.initialY
              );
              updated.initialX = clamped.x;
              updated.initialY = clamped.y;
              updated.x = clamped.x;
              updated.y = clamped.y;
            }
          }
          return updated;
        })
      );
    },
    [commitSprites]
  );

  const moveSpriteOnStage = useCallback(
    (spriteId, x, y) => {
      if (isPlayingRef.current) return;
      const clamped = clampStageCoords(x, y);
      commitSprites((prev) =>
        prev.map((s) =>
          s.id === spriteId
            ? { ...s, x: clamped.x, y: clamped.y, initialX: clamped.x, initialY: clamped.y }
            : s
        )
      );
    },
    [commitSprites]
  );

  return {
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
  };
}
