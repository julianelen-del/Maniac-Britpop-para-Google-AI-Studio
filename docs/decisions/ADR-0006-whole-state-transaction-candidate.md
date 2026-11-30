# ADR-0006: Whole-state transaction candidate

- Status: Accepted
- Date: 2026-11-09

## Context

Some gameplay actions must modify multiple parts of the active state together. A partial result would make the game inconsistent. The MVP state is small, so optimizing partial copies would add risk without measured benefit.

## Decision candidate

- Copy the complete `GameStateData` through the tested flat-data roundtrip.
- Execute one synchronous action against the candidate only.
- Reject nested transactions.
- Do not allow `await` or asynchronous work inside an action.
- Validate the candidate through the existing typed reconstruction path.
- Commit by asking `GameStateStore` to create and install another validated copy.
- Lower the transaction guard before emitting one post-commit notification.
- Emit no notification after failure.
- Keep persistence separate from transaction execution.

## MVP action

A technical exchange moves `item_test_1` from `character_test_a` to `npc_test` and sets `puzzle_test_exchange_solved` to true. Both changes commit together or neither appears.

## Explicit exclusions

- Nested transactions.
- Undo or redo.
- Transaction history.
- Partial state copies.
- Text-path setters.
- Generic command registries.
- Puzzle DSLs.
- New NPC, world or story blocks.

## Validation gate

The decision becomes Accepted only if editor and CLI tests prove success, injected failures at three points, unchanged hashes after failure, candidate isolation, post-commit isolation, reentry rejection, idempotent repetition failure, event timing and JSON/SHA-256 compatibility.
