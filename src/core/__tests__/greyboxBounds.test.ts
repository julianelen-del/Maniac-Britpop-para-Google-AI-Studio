import { describe, expect, it } from 'vitest';
import {
  BODY_HALF_SIZE,
  ROOMS,
  ROOM_A_ID,
  ROOM_B_ID,
  ROOM_C_ID,
  RoomId,
  UI_TOP_Y,
  bodyFitsAboveUI,
  clampToWalkBounds,
} from '../greybox/greyboxLogic';

describe('Greybox Rooms A, B & C bounds and UI clearance', () => {
  it.each([ROOM_A_ID, ROOM_B_ID, ROOM_C_ID] as RoomId[])(
    'restringe coordenadas fuera de límites en %s',
    (roomId) => {
      const bounds = ROOMS[roomId].walkBounds;
      expect(clampToWalkBounds({ x: -500, y: 20 }, bounds)).toEqual({
        x: bounds.x,
        y: bounds.y,
      });
      expect(clampToWalkBounds({ x: 1800, y: 900 }, bounds)).toEqual({
        x: bounds.x + bounds.width,
        y: bounds.y + bounds.height,
      });
    },
  );

  it.each([ROOM_A_ID, ROOM_B_ID, ROOM_C_ID] as RoomId[])(
    'mantiene el cuerpo del personaje por encima del panel UI en %s',
    (roomId) => {
      const bounds = ROOMS[roomId].walkBounds;
      const lowest = clampToWalkBounds({ x: 5000, y: 5000 }, bounds);
      expect(bodyFitsAboveUI(lowest)).toBe(true);
      expect(lowest.y + BODY_HALF_SIZE.y).toBeLessThan(UI_TOP_Y);
    },
  );
});
