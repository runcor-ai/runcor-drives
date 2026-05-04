# runcor-drives

> Motivational substrate for AI agents.
> Four drives: resource pressure, curiosity, reactivity, coherence.
> Stateless, pure functions. Zero runtime dependencies. **NO survival drive.**

`runcor-drives` is the cognitive substrate's "what makes the agent want to do something." It implements the four drives that, in the AGI harness architecture, prevent an emergent agent from rationally choosing inaction:

1. **Resource pressure** — budget/runway/capacity decay forces action; not just tracking
2. **Curiosity** — unexplored regions attract attention
3. **Reactivity** — environment events demand response
4. **Coherence** — self-theory ↔ action mismatch creates pressure

There is **no survival drive**. Termination is a legitimate outcome of goal-discovery — the agent must be free to choose its end. See Constitution Principle II.

## Install

```bash
npm install runcor-drives
```

## Quickstart

```ts
import { computeDrives, renderPressureBlock } from 'runcor-drives';

const pressure = computeDrives({
  resource: { remaining: 38, total: 100, burnPerCycle: 6, cyclesUsed: 14 },
  curiosity: {
    exploredAreas: ['marketing', 'product'],
    knownAreas: ['marketing', 'product', 'sales', 'finance', 'legal'],
    recentExplorationCycles: 5,
  },
  reactivity: {
    pendingEvents: [
      { kind: 'inbound-email', urgency: 'high', age: 0 },
      { kind: 'overdue-commitment', urgency: 'medium', age: 3 },
    ],
  },
  coherence: {
    selfTheoryClaims: ['I value evidence over speed'],
    recentActions: [{ action: 'committed without evidence', confidence: 0.8 }],
  },
});

console.log(pressure.dominantDrive); // 'resource' | 'curiosity' | 'reactivity' | 'coherence'
console.log(renderPressureBlock(pressure)); // ready for prompt injection
```

## What it does NOT do

- Does NOT persist state
- Does NOT call LLMs or external APIs
- Does NOT include a survival drive
- Does NOT modify any other runcor sibling

## License

MIT.
