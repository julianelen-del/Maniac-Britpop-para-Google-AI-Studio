# ADR-0002: GameState residency and controlled access

- Status: Accepted
- Date: 2026-11-05
- Decision candidate: A persistent Node service owns the active `GameStateData` instance and exposes snapshots rather than mutable internal collections.

## Context

The active state must survive scene changes, support atomic replacement after loading, and remain testable without loading gameplay scenes. Godot Autoload nodes are loaded before regular scenes and remain available across scene changes, which fits the lifetime requirement. An Autoload is not a true language-level singleton, so the design must not rely on impossible uniqueness guarantees.

## Candidate design

- `GameStateStore extends Node`.
- A private-by-convention `_state: GameStateData` is the only active state instance.
- `get_state_snapshot()` returns a deep copy.
- `replace_with_candidate()` validates by flat roundtrip and stores a separate copy.
- `create_new_state()` replaces the active session with a new valid state.
- Domain managers will later receive explicit mutation APIs; direct public access to `_state` is forbidden.

## Why not expose GameStateData directly

Returning the active instance would allow any caller to mutate nested dictionaries and arrays, bypassing invariants, transactions and tests.

## Validation gate

The decision becomes Accepted only if editor and CLI tests prove:

1. the store starts valid;
2. snapshots cannot mutate internal state;
3. replacement does not retain the candidate reference;
4. null replacement is rejected without mutation;
5. reset creates a clean session;
6. registration as an Autoload does not break the existing test suite.
