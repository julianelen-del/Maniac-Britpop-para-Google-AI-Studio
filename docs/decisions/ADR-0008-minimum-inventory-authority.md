# ADR-0008: Minimum inventory authority

- Status: Accepted
- Date: 2026-11-11

## Context

The MVP needs a single authority for item ownership before visual rooms are introduced. Items are identified by stable IDs and must exist under at most one owner. Failed operations must leave the active state unchanged.

## Decision candidate

- `InventoryManager` is the only public mutation boundary for `GameStateData.inventories`.
- The manager receives a `GameStateStore` instead of using the global Autoload in unit tests.
- Known item and owner IDs are configured explicitly for the MVP.
- Queries return independent arrays.
- Registration rejects duplicates.
- Transfers validate the current owner, create a candidate snapshot, mutate the candidate and commit only after inventory validation.
- The minimum MVP supports owners representing both protagonists and the technical NPC.
- Physical world placement is intentionally deferred to the greybox/world-state block.

## Explicit exclusions

- Item combination.
- Stacks or quantities.
- Dropping at arbitrary coordinates.
- Shared global inventory.
- Item definitions, icons or UI.
- Scene-node ownership.
- EventBus integration before the first visual consumer exists.

## Validation gate

The decision becomes Accepted only if tests prove unique registration, duplicate rejection, atomic protagonist transfer, NPC transfer, unchanged hashes after failure, rejection of unknown IDs and same-owner transfer, independent query results, duplicate-state detection and survival through transactional save/load.
