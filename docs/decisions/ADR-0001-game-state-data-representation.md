# ADR-0001: GameStateData representation

- Status: Accepted
- Date: 2026-11-04
- Decision: Use a typed `RefCounted` class with explicit conversion to and from flat dictionaries.

## Context

Two candidates were implemented and tested under Godot 4.7.2 with GUT 9.7.1:

1. `ResourceGameStateData`, based on `Resource`.
2. `TypedGameStateData`, based on `RefCounted`.

Both candidates passed roundtrip, independent-copy and invalid-type tests in the editor and CLI. The CLI result was 7/7 tests, 11 assertions and exit code 0.

## Decision

The mutable active game state will use `GameStateData extends RefCounted`.

Static definitions such as item, character, scene and dialogue data may use `Resource` where appropriate.

Persistence will use explicit flat conversion rather than saving the active object directly.

## Reasons

- Separates mutable runtime state from static content resources.
- Avoids depending on resource-path cache semantics for the active save state.
- Makes copy and transaction boundaries explicit.
- Keeps JSON or another physical save format behind a serializer contract.
- Remains strongly typed inside the running game.

## Consequences

- Conversion and validation code must be maintained explicitly.
- Deep-copy behavior must be covered by tests.
- Dictionaries are transport representations only, never the authoritative runtime model.
