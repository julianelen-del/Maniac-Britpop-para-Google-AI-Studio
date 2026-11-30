import { GameStateData } from '../data/gameStateData';
import {
  DoorDefinition,
  RoomDefinition,
  RoomId,
  Vec2,
  WalkBounds,
  clampToWalkBounds,
  distanceBetween,
} from '../greybox/greyboxLogic';
import { ConditionExpr, evaluateCondition } from './ruleEngine';

export interface DoorGraphEdge<R extends string = RoomId> {
  doorId: string;
  fromRoom: R;
  toRoom: R;
  requiredFlag?: string;
  condition?: ConditionExpr;
}

export function isPointInsideBounds(point: Vec2, bounds: WalkBounds): boolean {
  return (
    point.x >= bounds.x &&
    point.x <= bounds.x + bounds.width &&
    point.y >= bounds.y &&
    point.y <= bounds.y + bounds.height
  );
}

export function isPointWalkable(
  walkBounds: WalkBounds,
  obstacles: WalkBounds[],
  point: Vec2,
): boolean {
  if (!isPointInsideBounds(point, walkBounds)) {
    return false;
  }
  for (const obs of obstacles) {
    if (
      point.x > obs.x &&
      point.x < obs.x + obs.width &&
      point.y > obs.y &&
      point.y < obs.y + obs.height
    ) {
      return false;
    }
  }
  return true;
}

export function clampToWalkArea(
  walkBounds: WalkBounds,
  obstacles: WalkBounds[],
  point: Vec2,
): Vec2 {
  const inBounds = clampToWalkBounds(point, walkBounds);
  if (isPointWalkable(walkBounds, obstacles, inBounds)) {
    return inBounds;
  }

  let best: Vec2 | null = null;
  let bestDist = Infinity;

  const tryCandidate = (raw: Vec2) => {
    const c = clampToWalkBounds(raw, walkBounds);
    if (isPointWalkable(walkBounds, obstacles, c)) {
      const d = distanceBetween(inBounds, c);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
  };

  for (const obs of obstacles) {
    const insideX = inBounds.x > obs.x && inBounds.x < obs.x + obs.width;
    const insideY = inBounds.y > obs.y && inBounds.y < obs.y + obs.height;
    if (!insideX || !insideY) continue;

    const pad = 2;
    tryCandidate({ x: obs.x - pad, y: inBounds.y });
    tryCandidate({ x: obs.x + obs.width + pad, y: inBounds.y });
    tryCandidate({ x: inBounds.x, y: obs.y - pad });
    tryCandidate({ x: inBounds.x, y: obs.y + obs.height + pad });
    tryCandidate({ x: obs.x - pad, y: obs.y - pad });
    tryCandidate({ x: obs.x + obs.width + pad, y: obs.y - pad });
    tryCandidate({ x: obs.x - pad, y: obs.y + obs.height + pad });
    tryCandidate({ x: obs.x + obs.width + pad, y: obs.y + obs.height + pad });
  }

  if (best) {
    return best;
  }

  // Fallback nearest-open-floor probe if trapped inside overlapping obstacles
  const maxX = walkBounds.x + walkBounds.width;
  const maxY = walkBounds.y + walkBounds.height;
  for (let y = walkBounds.y; y <= maxY; y += 8) {
    for (let x = walkBounds.x; x <= maxX; x += 8) {
      const c = { x, y };
      if (isPointWalkable(walkBounds, obstacles, c)) {
        const d = distanceBetween(inBounds, c);
        if (d < bestDist) {
          bestDist = d;
          best = c;
        }
      }
    }
  }

  return best ?? inBounds;
}

function segmentIntersectsRect(a: Vec2, b: Vec2, rect: WalkBounds): boolean {
  const steps = Math.max(8, Math.ceil(distanceBetween(a, b) / 6));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = a.x + (b.x - a.x) * t;
    const py = a.y + (b.y - a.y) * t;
    if (
      px > rect.x &&
      px < rect.x + rect.width &&
      py > rect.y &&
      py < rect.y + rect.height
    ) {
      return true;
    }
  }
  return false;
}

export function hasLineOfSight(
  walkBounds: WalkBounds,
  obstacles: WalkBounds[],
  a: Vec2,
  b: Vec2,
): boolean {
  if (!isPointWalkable(walkBounds, obstacles, a) || !isPointWalkable(walkBounds, obstacles, b)) {
    return false;
  }
  for (const obs of obstacles) {
    if (segmentIntersectsRect(a, b, obs)) {
      return false;
    }
  }
  return true;
}

export function findPathInRoom(
  walkBounds: WalkBounds,
  obstacles: WalkBounds[],
  from: Vec2,
  to: Vec2,
  gridStep = 20,
): Vec2[] {
  const start = clampToWalkArea(walkBounds, obstacles, from);
  const goal = clampToWalkArea(walkBounds, obstacles, to);

  if (distanceBetween(start, goal) < 2) {
    return [goal];
  }

  if (hasLineOfSight(walkBounds, obstacles, start, goal)) {
    return [goal];
  }

  // Deterministic waypoint graph around obstacle corners + uniform grid
  const cols = Math.max(2, Math.floor(walkBounds.width / gridStep) + 1);
  const rows = Math.max(2, Math.floor(walkBounds.height / gridStep) + 1);

  interface Node {
    idx: number;
    pos: Vec2;
  }

  const nodes: Node[] = [];
  const startIdx = 0;
  nodes.push({ idx: startIdx, pos: start });

  const walkableGrid = new Map<string, number>();
  for (let r = 0; r < rows; r++) {
    const y = Math.min(walkBounds.y + r * gridStep, walkBounds.y + walkBounds.height);
    for (let c = 0; c < cols; c++) {
      const x = Math.min(walkBounds.x + c * gridStep, walkBounds.x + walkBounds.width);
      const p = { x, y };
      if (isPointWalkable(walkBounds, obstacles, p)) {
        const idx = nodes.length;
        nodes.push({ idx, pos: p });
        walkableGrid.set(`${c},${r}`, idx);
      }
    }
  }

  // Add corner clearance waypoints around obstacles for smooth turns
  const margin = 8;
  for (const obs of obstacles) {
    const corners: Vec2[] = [
      { x: obs.x - margin, y: obs.y - margin },
      { x: obs.x + obs.width + margin, y: obs.y - margin },
      { x: obs.x - margin, y: obs.y + obs.height + margin },
      { x: obs.x + obs.width + margin, y: obs.y + obs.height + margin },
    ];
    for (const corner of corners) {
      if (isPointWalkable(walkBounds, obstacles, corner)) {
        nodes.push({ idx: nodes.length, pos: corner });
      }
    }
  }

  const goalIdx = nodes.length;
  nodes.push({ idx: goalIdx, pos: goal });

  const n = nodes.length;
  const dist = new Float64Array(n).fill(Infinity);
  const prev = new Int32Array(n).fill(-1);
  const visited = new Uint8Array(n);

  dist[startIdx] = 0;

  // Build local edges for grid + line-of-sight edges to start, goal, and obstacle corners
  const adjacency: Array<Array<{ to: number; w: number }>> = Array.from({ length: n }, () => []);

  const connect = (a: number, b: number) => {
    const d = distanceBetween(nodes[a].pos, nodes[b].pos);
    adjacency[a].push({ to: b, w: d });
    adjacency[b].push({ to: a, w: d });
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const u = walkableGrid.get(`${c},${r}`);
      if (u === undefined) continue;
      for (const [dc, dr] of [
        [1, 0],
        [0, 1],
        [1, 1],
        [1, -1],
      ]) {
        const v = walkableGrid.get(`${c + dc},${r + dr}`);
        if (v !== undefined && hasLineOfSight(walkBounds, obstacles, nodes[u].pos, nodes[v].pos)) {
          connect(u, v);
        }
      }
    }
  }

  const specialIndices = [startIdx, goalIdx];
  for (let i = 1 + walkableGrid.size; i < goalIdx; i++) {
    specialIndices.push(i);
  }

  for (const s of specialIndices) {
    for (let j = 0; j < n; j++) {
      if (s === j) continue;
      if (
        distanceBetween(nodes[s].pos, nodes[j].pos) <= gridStep * 2.5 ||
        specialIndices.includes(j)
      ) {
        if (hasLineOfSight(walkBounds, obstacles, nodes[s].pos, nodes[j].pos)) {
          connect(s, j);
        }
      }
    }
  }

  // Dijkstra / A* over small deterministic graph
  for (let iter = 0; iter < n; iter++) {
    let u = -1;
    let bestF = Infinity;
    for (let i = 0; i < n; i++) {
      if (!visited[i] && dist[i] < Infinity) {
        const f = dist[i] + distanceBetween(nodes[i].pos, goal);
        if (f < bestF) {
          bestF = f;
          u = i;
        }
      }
    }
    if (u === -1 || u === goalIdx) break;
    visited[u] = 1;

    for (const edge of adjacency[u]) {
      if (visited[edge.to]) continue;
      const alt = dist[u] + edge.w;
      if (alt < dist[edge.to]) {
        dist[edge.to] = alt;
        prev[edge.to] = u;
      }
    }
  }

  if (prev[goalIdx] === -1) {
    return [goal];
  }

  const rawPath: Vec2[] = [];
  let cur = goalIdx;
  while (cur !== -1 && cur !== startIdx) {
    rawPath.push(nodes[cur].pos);
    cur = prev[cur];
  }
  rawPath.reverse();

  // String-pull smoothing: drop redundant intermediate waypoints that preserve line-of-sight
  const full = [start, ...rawPath];
  const smoothed: Vec2[] = [];
  let anchor = 0;
  while (anchor < full.length - 1) {
    let furthest = anchor + 1;
    for (let probe = full.length - 1; probe > anchor + 1; probe--) {
      if (hasLineOfSight(walkBounds, obstacles, full[anchor], full[probe])) {
        furthest = probe;
        break;
      }
    }
    smoothed.push(full[furthest]);
    anchor = furthest;
  }

  return smoothed.length > 0 ? smoothed : [goal];
}

export function isDoorAccessible<R extends string = RoomId>(
  state: GameStateData,
  door: DoorDefinition<R> & { unlockCondition?: ConditionExpr },
): boolean {
  if (door.requiredFlag && state.flags[door.requiredFlag] !== true) {
    return false;
  }
  if (door.unlockCondition && !evaluateCondition(state, door.unlockCondition)) {
    return false;
  }
  return true;
}

export function buildRoomGraph<R extends string = RoomId>(
  rooms: Record<R, RoomDefinition<R>>,
): Record<R, DoorGraphEdge<R>[]> {
  const graph = {} as Record<R, DoorGraphEdge<R>[]>;
  for (const roomId of Object.keys(rooms) as R[]) {
    graph[roomId] = rooms[roomId].doors.map((door) => ({
      doorId: door.id,
      fromRoom: roomId,
      toRoom: door.targetRoom,
      requiredFlag: door.requiredFlag,
    }));
  }
  return graph;
}

export function getReachableRooms<R extends string = RoomId>(
  state: GameStateData,
  startRoom: R,
  rooms: Record<R, RoomDefinition<R>>,
): R[] {
  const visited = new Set<R>([startRoom]);
  const queue: R[] = [startRoom];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const room = rooms[current];
    if (!room) continue;

    for (const door of room.doors) {
      if (!isDoorAccessible(state, door)) continue;
      if (!visited.has(door.targetRoom)) {
        visited.add(door.targetRoom);
        queue.push(door.targetRoom);
      }
    }
  }

  return Array.from(visited);
}

export function findShortestRoomPath<R extends string = RoomId>(
  state: GameStateData,
  fromRoom: R,
  toRoom: R,
  rooms: Record<R, RoomDefinition<R>>,
): { reachable: boolean; rooms: R[]; doorIds: string[] } {
  if (fromRoom === toRoom) {
    return { reachable: true, rooms: [fromRoom], doorIds: [] };
  }

  const visited = new Set<R>([fromRoom]);
  const parent = new Map<R, { prevRoom: R; doorId: string }>();
  const queue: R[] = [fromRoom];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const room = rooms[current];
    if (!room) continue;

    for (const door of room.doors) {
      if (!isDoorAccessible(state, door)) continue;
      if (visited.has(door.targetRoom)) continue;
      visited.add(door.targetRoom);
      parent.set(door.targetRoom, { prevRoom: current, doorId: door.id });
      if (door.targetRoom === toRoom) {
        const roomsPath: R[] = [toRoom];
        const doorIds: string[] = [];
        let cursor: R = toRoom;
        while (cursor !== fromRoom) {
          const step = parent.get(cursor)!;
          doorIds.push(step.doorId);
          roomsPath.push(step.prevRoom);
          cursor = step.prevRoom;
        }
        roomsPath.reverse();
        doorIds.reverse();
        return { reachable: true, rooms: roomsPath, doorIds };
      }
      queue.push(door.targetRoom);
    }
  }

  return { reachable: false, rooms: [], doorIds: [] };
}
