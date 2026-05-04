# Claude / Agent Notes for runcor-drives

## What this is

Motivational substrate. Four drives as pure functions: resource, curiosity, reactivity, coherence. Stateless. No survival drive (Constitution Principle II).

## Where to start

1. `.specify/memory/constitution.md` — 5 principles, 2 NON-NEGOTIABLE (Standalone, Four-Drives-No-Survival)
2. `specs/001-runcor-drives-core/spec.md` — 6 user stories, 8 functional requirements

## Tech stack (locked)

- Node.js >=20.6.0, TypeScript 5.x strict
- Vitest, tsup
- ZERO runtime deps. No peerDeps either.

## Architecture

```
src/
├── index.ts          Public API + types
├── resource.ts       resourcePressure() — budget/runway pressure
├── curiosity.ts      curiosityPressure() — unexplored region attraction
├── reactivity.ts     reactivityPressure() — environment event response demand
├── coherence.ts      coherencePressure() — self-theory ↔ action mismatch
├── aggregate.ts      computeDrives() + renderPressureBlock()
└── types.ts          PressureSignal, DrivePressure, all input types
```

## Don't do

- Don't add a survival drive (Principle II — termination is a goal-discovery outcome)
- Don't add persistence (Principle III — stateless)
- Don't call LLMs (FR-005)
- Don't modify other siblings (Principle I)
