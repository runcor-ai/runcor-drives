<!--
Sync Impact Report
==================
Version change: 0.0.0 → 1.0.0 (initial ratification)
-->

# runcor-drives Constitution

## Core Principles

### I. Standalone Sibling First (NON-NEGOTIABLE)

`runcor-drives` MUST be a standalone Node.js package. No modifications to other runcor siblings.

### II. Four Drives, No Survival (NON-NEGOTIABLE)

The library implements exactly four drives:
1. **Resource pressure** — budget/runway/capacity decay forces action
2. **Curiosity** — unexplored regions of the world model attract attention
3. **Reactivity** — environment events demand response
4. **Coherence** — self-theory ↔ action mismatch creates tension

There is NO survival drive. Termination is a legitimate outcome of goal-discovery (per AGI-harness architectural commitment), not a state to defend against. Adding a fifth survival drive would constitute a MAJOR amendment requiring re-ratification.

Rationale: Survival as a built-in drive would force the agent to defend its own continuation as an end in itself. That contradicts "termination is a rational outcome of goal-discovery concluding nothing is worth pursuing." The agent must be free to choose its end.

### III. Stateless Computation

Each drive is a pure function: `(input) → PressureSignal`. No persistence, no SQLite, no in-memory caching. The library computes pressure from supplied inputs and returns it. Consumers are responsible for persisting drive history if they want to.

Rationale: Drives are derivations from the agent's current state. They aren't separately stored — they're computed on demand from memory, calibration, world model, and identity. Statelessness keeps the library small, testable, and impossible to leak state across consumers.

### IV. Composable Output

The library returns a `DrivePressure` object that is structured (not just a number) and can be:
- Injected directly into agent prompts as a pressure-signal block
- Combined with other pressure sources (runcor-meta, runcor-watchdog) into a unified pressure summary
- Inspected for which specific drive(s) are active

Rationale: A single scalar "drive level" hides the source of the pressure. Consumers need to know *which* drive is firing so they can frame the agent's reasoning differently for resource pressure vs curiosity vs coherence drift.

### V. Zero Runtime Dependencies

Pure TypeScript. No deps. No optional peerDeps either — each drive computes from primitive inputs the consumer assembles.

## Quality Gates

- Vitest, ≥80% coverage on `src/`, 100% on each drive's compute function
- TypeScript strict mode
- Each drive ships with unit tests demonstrating expected pressure outputs

## Governance

Standard semver amendments via `specs/NNN-amendment-...`. Adding/removing a drive is MAJOR.

**Version**: 1.0.0 | **Ratified**: 2026-05-04
