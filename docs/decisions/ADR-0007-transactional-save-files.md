# ADR-0007: Transactional save files

- Status: Accepted
- Date: 2026-11-10

## Context

The project already has typed runtime state, validated JSON and SHA-256 integrity. A failed write must not destroy the last valid save, and a corrupt primary save must be recoverable from a known-good backup.

## Decision candidate

Use three physical paths derived from one base path:

- primary: the active save;
- `.tmp`: an uncommitted candidate;
- `.bak`: the previous verified primary.

Save flow:

1. Validate and copy `GameStateData`.
2. Build the canonical integrity envelope.
3. Write and flush the temporary file.
4. Read and verify the temporary file.
5. Move the current primary to backup when present.
6. Promote the temporary file to primary.
7. Read and verify the promoted primary.
8. Restore the backup if promotion verification fails.

Load flow:

1. Load and verify the primary.
2. If invalid, load and verify the backup.
3. Report whether recovery used the backup.
4. Reject the operation if neither file is valid.

## Boundaries

- One save slot only for the MVP.
- No automatic migration yet.
- No encryption or anti-cheat behavior.
- Loading returns a candidate state; it does not replace the active GameState automatically.
- Save and load remain separate from gameplay transactions.

## Validation gate

The decision becomes Accepted only if tests prove exact restore, temp cleanup, backup preservation, recovery from malformed primary and tampered checksum, rejection when both files are corrupt, correct missing-file handling and no retained mutable state reference.
