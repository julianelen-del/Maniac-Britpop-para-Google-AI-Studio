ADR-0003: Six selectable protagonists
Status: Accepted
Date: 2026-11-07
Context
Britpop Mansion originally planned eight selectable protagonists, with three chosen for each playthrough.

Selecting three characters from eight produces 56 possible teams. This creates substantial costs in conditional dialogue, puzzle routes, animation, character interactions and quality assurance.

Decision
The final game will provide exactly six selectable protagonists.

The player will continue selecting exactly three protagonists per playthrough.

This produces 20 possible teams.

Reasons
Reduces team combinations from 56 to 20, a reduction of approximately 64.3%.
Preserves meaningful replayability.
Allows more animation, writing, puzzle differentiation and testing per protagonist.
Reduces the probability of unreachable states and selection-dependent dead ends.
Reinvests production savings in presentation and polish rather than reducing quality.
Consequences
The MVP still uses two technical protagonists.
PartyState must eventually validate six registered protagonists and three selected protagonists.
The eight existing narrative candidates must later be audited.
Essential functions belonging to the two removed protagonists must be merged into the remaining six, transferred to NPCs or eliminated if redundant.
The quality target remains unchanged.
The scope may not return to eight protagonists without post-MVP evidence and a new executive decision.