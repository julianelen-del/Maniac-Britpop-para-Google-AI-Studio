# ADR-0009: First visible greybox

- Status: Accepted
- Date: 2026-11-16

## Context

The state, persistence, transactions and minimum inventory authority are validated. The next risk is whether that foundation integrates correctly with Godot's real scene tree, input, coordinates and scene lifecycle.

## Decision candidate

Build one deliberately simple 1280x720 technical room with:

- one visible provisional protagonist;
- direct click-to-move constrained to a rectangular walkable floor;
- one visible item whose logical owner is `world_scene_test_a`;
- a two-step interaction: a distant click approaches, a close click collects;
- pickup through the existing `InventoryManager`;
- immediate disabling of item input after a successful transfer;
- a minimal inventory label rebuilt from persistent state;
- deterministic direct-scene initialization when inventories are empty;
- no final art, navigation mesh, obstacles, animation, dialogue, sound or second room.

The scene derives item visibility from the single inventory ownership source. It never infers room presence from absence, reads UI as state or accesses `GameState._state`.

## Explicit simplifications

- No queued interaction is retained while walking.
- A new ground click replaces the previous movement target.
- Pickup never occurs automatically upon arrival.
- World ownership is represented temporarily as an inventory owner for this first greybox only.
- A formal world-location model is reconsidered before the second room.

## Validation gate

The decision becomes Accepted only if:

1. the scene opens without parser or runtime errors;
2. movement remains inside floor bounds;
3. a distant item interaction does not collect;
4. a close interaction transfers through InventoryManager;
5. the node becomes non-interactive and invisible only after success;
6. a second attempt cannot duplicate the item;
7. a new walk target replaces the old target;
8. reinstantiating the scene reconstructs the collected state;
9. tests isolate and reset the GameState Autoload;
10. the full suite passes in editor and CLI;
11. a Windows build reproduces the interaction under normal and resized windows.
