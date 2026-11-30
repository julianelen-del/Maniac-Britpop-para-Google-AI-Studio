# ADR-0004: JSON physical save format

- Status: Accepted
- Date: 2026-11-07

## Context

`GameStateData` is a typed `RefCounted` runtime model with explicit conversion to flat data. The MVP needs a physical representation that can be inspected, validated, hashed, written to `user://`, restored exactly and rejected safely when malformed.

Two candidates were compared under Godot 4.7.2 with GUT 9.7.1:

1. JSON text written with `FileAccess`.
2. A native Resource wrapper written with `ResourceSaver` and loaded with `ResourceLoader`.

Both candidates passed exact roundtrip, invalid-structure rejection and physical write/read tests. The full suite passed in the editor and CLI with 19/19 tests, 43 assertions and exit code 0.

## Decision

Use validated JSON as the physical save format for the MVP.

- `GameStateData` remains the authoritative typed runtime model.
- `JsonSaveFormat` is a boundary codec, not the owner of game state.
- `FileAccess` will write and read the physical file under `user://`.
- Parsed JSON is normalized only at explicitly declared schema boundaries, then validated by `GameStateData`.
- Native Resources remain available for static definitions, not save-game payloads.

## Reasons

- Human-readable during MVP debugging.
- Deterministic output can be hashed and compared.
- Schema versions and migrations remain explicit.
- Corrupt or malformed text can be rejected before restoring active state.
- Avoids coupling save files to Resource loading and cache semantics.

## Consequences

- Numeric fields require controlled normalization because JSON numbers may parse as floats.
- Every decoded payload must pass structural and domain validation.
- The SaveManager must use temporary, current and backup files transactionally.
- SHA-256 integrity and canonical payload rules are resolved in the next implementation decision.
