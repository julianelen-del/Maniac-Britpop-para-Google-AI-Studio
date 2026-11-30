import { describe, expect, it } from 'vitest';
import {
  clampToWalkArea,
  findPathInRoom,
  findShortestRoomPath,
  getReachableRooms,
  hasLineOfSight,
  isPointWalkable,
} from '../engine/navigationGraph';
import {
  ACCESS_FLAG_ID,
  ROOMS,
  ROOM_A_ID,
  ROOM_B_ID,
  ROOM_C_ID,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';

describe('NavigationGraph (pathfinding intra-sala con obstáculos y grafo de habitaciones)', () => {
  it('rodea obstáculos dentro de room_grey_b sin cruzar el rectángulo bloqueado', () => {
    const roomB = ROOMS[ROOM_B_ID];
    const from = { x: 470, y: 530 };
    const to = { x: 750, y: 530 };

    expect(hasLineOfSight(roomB.walkBounds, roomB.obstacles, from, to)).toBe(false);

    const path = findPathInRoom(roomB.walkBounds, roomB.obstacles, from, to);
    expect(path.length).toBeGreaterThanOrEqual(2);
    expect(path[path.length - 1]).toEqual(to);

    let prev = from;
    for (const wp of path) {
      expect(isPointWalkable(roomB.walkBounds, roomB.obstacles, wp)).toBe(true);
      expect(hasLineOfSight(roomB.walkBounds, roomB.obstacles, prev, wp)).toBe(true);
      prev = wp;
    }
  });

  it('expulsa puntos dentro de un obstáculo al borde caminable más cercano', () => {
    const roomB = ROOMS[ROOM_B_ID];
    const obs = roomB.obstacles[0];
    const inside = { x: obs.x + obs.width / 2, y: obs.y + obs.height / 2 };
    const clamped = clampToWalkArea(roomB.walkBounds, roomB.obstacles, inside);
    expect(isPointWalkable(roomB.walkBounds, roomB.obstacles, clamped)).toBe(true);
  });

  it('calcula accesibilidad del grafo de habitaciones respetando puertas bloqueadas', () => {
    const state = createInitialTechnicalState();
    expect(getReachableRooms(state, ROOM_A_ID, ROOMS)).toEqual([ROOM_A_ID, ROOM_B_ID]);
    expect(findShortestRoomPath(state, ROOM_A_ID, ROOM_C_ID, ROOMS).reachable).toBe(false);

    state.flags[ACCESS_FLAG_ID] = true;
    const path = findShortestRoomPath(state, ROOM_A_ID, ROOM_C_ID, ROOMS);
    expect(path.reachable).toBe(true);
    expect(path.rooms).toEqual([ROOM_A_ID, ROOM_B_ID, ROOM_C_ID]);
    expect(path.doorIds).toEqual(['door_ab', 'access_gate_bc']);
  });
});
