# ADR-0005: Canonical payload and SHA-256 integrity

- Status: Accepted
- Date: 2026-11-07

## Context

The MVP uses validated JSON as its physical save format. Integrity checking must detect accidental truncation or modification without treating the checksum as security against a deliberate attacker.

A checksum is only stable when semantically equivalent payloads have the same textual representation. JSON key order therefore needs a canonical rule before hashing.

## Decision candidate

- Canonicalize the flat payload with `JSON.stringify(payload, "", true, true)`.
- Sort dictionary keys recursively through Godot's `sort_keys` behavior.
- Preserve array order because arrays are semantically ordered.
- Hash the canonical UTF-8 payload with SHA-256 through `HashingContext`.
- Store an envelope with exactly `algorithm`, `checksum` and `payload`.
- Calculate the checksum over `payload` only, never over the checksum field itself.
- Reject unknown algorithms, malformed envelopes or mismatched checksums before decoding `GameStateData`.

## Boundaries

- This protects against accidental corruption, incomplete writes and unintended edits.
- It is not anti-cheat, encryption or authentication.
- SaveManager transactionality remains a separate decision.

## Validation gate

The decision becomes Accepted only if tests prove deterministic hashing across dictionary key order, sensitivity to payload changes, correct SHA-256 shape, valid-envelope acceptance, tampering rejection and independent payload copies.
