import { describe, expect, it } from 'vitest';
import { getRoomStageLayout } from '../../components/RoomStageConfig';
import {
  CAMPAIGN_HOTSPOTS,
  CAMPAIGN_NPCS,
  CAMPAIGN_PICKUPS,
} from '../campaign/fullMovieCampaign';
import { MOVIE_ROOMS, MOVIE_ROOM_IDS, MovieRoomId } from '../creative/movieScriptBlueprint';
import { clampToWalkArea, findPathInRoom, isPointWalkable } from '../engine/navigationGraph';
import { APPROACH_OFFSET, CharacterId, Vec2, WalkBounds } from '../greybox/greyboxLogic';

const ILLUSTRATED_ROOMS = new Set<MovieRoomId>([
  'scene_house_empty_2024',
  'scene_house_porch',
  'scene_house_living',
  'scene_house_kitchen',
  'scene_house_studio',
  'scene_camden_pub',
  'scene_camden_records',
]);

const ALL_PROTAGONIST_IDS: CharacterId[] = [
  'character_test_a',
  'character_test_b',
  'character_test_c',
  'character_test_d',
  'character_test_e',
  'character_test_f',
];

function hasObstacleClearance(point: Vec2, obstacles: WalkBounds[], minGap = 2): boolean {
  for (const obs of obstacles) {
    if (
      point.x > obs.x - minGap &&
      point.x < obs.x + obs.width + minGap &&
      point.y > obs.y - minGap &&
      point.y < obs.y + obs.height + minGap
    ) {
      return false;
    }
  }
  return true;
}

describe('Room placement, obstacle overshoot, spawns & narrative prop coverage', () => {
  it('ensures zero boundary hairlines and strictly walkable spawns/NPCs/doors/pickups/hotspots/props across all 15 rooms', () => {
    for (const roomId of MOVIE_ROOM_IDS) {
      const room = MOVIE_ROOMS[roomId];
      const isIllustrated = ILLUSTRATED_ROOMS.has(roomId);
      const layout = getRoomStageLayout(roomId, 'cartoon_ink', isIllustrated);
      expect(layout, `missing layout for ${roomId}`).not.toBeNull();
      if (!layout) continue;

      const { walkBounds, obstacles } = layout;

      // Any obstacle touching a walkBounds edge must overshoot outside it so no 0px hairline exists
      for (const obs of obstacles) {
        if (obs.y <= walkBounds.y + 4) {
          expect(obs.y, `${roomId} top obstacle overshoot`).toBeLessThanOrEqual(walkBounds.y - 16);
        }
        if (obs.x <= walkBounds.x + 4) {
          expect(obs.x, `${roomId} left obstacle overshoot`).toBeLessThanOrEqual(walkBounds.x - 16);
        }
      }

      if (layout.defaultSpawn) {
        expect(isPointWalkable(walkBounds, obstacles, layout.defaultSpawn), `${roomId} defaultSpawn`).toBe(true);
        expect(hasObstacleClearance(layout.defaultSpawn, obstacles), `${roomId} defaultSpawn clearance`).toBe(true);
      }

      for (const door of room.doors) {
        const approach = layout.doorOverrides?.[door.id]?.approachPoint ?? door.approachPoint;
        expect(isPointWalkable(walkBounds, obstacles, approach), `${roomId} door approach ${door.id}`).toBe(true);

        const targetLayout = getRoomStageLayout(
          door.targetRoom,
          'cartoon_ink',
          ILLUSTRATED_ROOMS.has(door.targetRoom),
        );
        expect(targetLayout).not.toBeNull();
        if (targetLayout) {
          const spawn =
            targetLayout.spawnOverrides?.[door.id] ??
            targetLayout.defaultSpawn ??
            door.spawnPosition;
          const clampedSpawn = clampToWalkArea(
            targetLayout.walkBounds,
            targetLayout.obstacles,
            spawn,
          );
          expect(
            isPointWalkable(targetLayout.walkBounds, targetLayout.obstacles, clampedSpawn),
            `spawn in ${door.targetRoom} from ${door.id}`,
          ).toBe(true);
          expect(
            hasObstacleClearance(clampedSpawn, targetLayout.obstacles),
            `spawn clearance in ${door.targetRoom} from ${door.id}`,
          ).toBe(true);
        }
      }

      const roomNpcs = CAMPAIGN_NPCS.filter((n) => n.roomId === roomId);
      for (const npc of roomNpcs) {
        const npcPos = layout.npcOverrides?.[npc.id] ?? npc.pos;
        expect(isPointWalkable(walkBounds, obstacles, npcPos), `${roomId} npc ${npc.id}`).toBe(true);
        expect(hasObstacleClearance(npcPos, obstacles), `${roomId} npc ${npc.id} clearance`).toBe(true);
        if (layout.defaultSpawn) {
          const npcTarget = clampToWalkArea(walkBounds, obstacles, {
            x: npcPos.x + (layout.defaultSpawn.x < npcPos.x ? -58 : 58),
            y: npcPos.y + 8,
          });
          const path = findPathInRoom(walkBounds, obstacles, layout.defaultSpawn, npcTarget, 12);
          expect(path.length, `${roomId} reachable npc ${npc.id}`).toBeGreaterThan(0);
        }
      }

      const roomPickups = CAMPAIGN_PICKUPS.filter((p) => p.roomId === roomId);
      for (const pickup of roomPickups) {
        const rawPos = layout.pickupOverrides?.[pickup.itemId] ?? pickup.pos;
        const walkTarget = clampToWalkArea(walkBounds, obstacles, {
          x: rawPos.x + (isIllustrated ? 0 : APPROACH_OFFSET.x),
          y: rawPos.y + (isIllustrated ? 68 : APPROACH_OFFSET.y),
        });
        expect(isPointWalkable(walkBounds, obstacles, walkTarget), `${roomId} pickup ${pickup.itemId}`).toBe(true);
        if (layout.defaultSpawn) {
          const path = findPathInRoom(walkBounds, obstacles, layout.defaultSpawn, walkTarget, 12);
          expect(path.length, `${roomId} reachable pickup ${pickup.itemId}`).toBeGreaterThan(0);
        }
      }

      const roomHotspots = CAMPAIGN_HOTSPOTS.filter((h) => h.roomId === roomId);
      for (const hotspot of roomHotspots) {
        const rawPos = layout.hotspotOverrides?.[hotspot.id] ?? hotspot.pos;
        const walkTarget = clampToWalkArea(walkBounds, obstacles, {
          x: rawPos.x,
          y: rawPos.y + 20,
        });
        expect(isPointWalkable(walkBounds, obstacles, walkTarget), `${roomId} hotspot ${hotspot.id}`).toBe(true);
        if (layout.defaultSpawn) {
          const path = findPathInRoom(walkBounds, obstacles, layout.defaultSpawn, walkTarget, 12);
          expect(path.length, `${roomId} reachable hotspot ${hotspot.id}`).toBeGreaterThan(0);
        }
      }

      expect(layout.narrativeProps.length, `${roomId} narrativeProps`).toBeGreaterThan(0);
      for (const prop of layout.narrativeProps) {
        expect(isPointWalkable(walkBounds, obstacles, prop.walkTo), `${roomId} prop ${prop.id}`).toBe(true);
        expect(hasObstacleClearance(prop.walkTo, obstacles), `${roomId} prop ${prop.id} clearance`).toBe(true);

        if (layout.defaultSpawn) {
          const path = findPathInRoom(walkBounds, obstacles, layout.defaultSpawn, prop.walkTo, 12);
          expect(path.length, `${roomId} reachable prop ${prop.id}`).toBeGreaterThan(0);
        }

        for (const charId of ALL_PROTAGONIST_IDS) {
          expect(prop.commentsEs[charId]?.trim().length, `${roomId}.${prop.id} ES ${charId}`).toBeGreaterThan(10);
          expect(prop.commentsEn[charId]?.trim().length, `${roomId}.${prop.id} EN ${charId}`).toBeGreaterThan(10);
        }
      }
    }
  });
});

