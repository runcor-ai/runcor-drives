// Aggregator — composes the four drives into a unified DrivePressure.

import { coherencePressure } from './coherence.js';
import { curiosityPressure } from './curiosity.js';
import { reactivityPressure } from './reactivity.js';
import { resourcePressure } from './resource.js';
import type { DriveName, DrivePressure, DrivePressureInputs, PressureSignal } from './types.js';

export function computeDrives(inputs: DrivePressureInputs): DrivePressure {
  const result: DrivePressure = { maxIntensity: 0, summary: '' };

  if (inputs.resource) result.resource = resourcePressure(inputs.resource);
  if (inputs.curiosity) result.curiosity = curiosityPressure(inputs.curiosity);
  if (inputs.reactivity) result.reactivity = reactivityPressure(inputs.reactivity);
  if (inputs.coherence) result.coherence = coherencePressure(inputs.coherence);

  // Find dominant drive by highest intensity
  const candidates: Array<[DriveName, PressureSignal]> = [];
  if (result.resource) candidates.push(['resource', result.resource]);
  if (result.curiosity) candidates.push(['curiosity', result.curiosity]);
  if (result.reactivity) candidates.push(['reactivity', result.reactivity]);
  if (result.coherence) candidates.push(['coherence', result.coherence]);

  if (candidates.length > 0) {
    let dominantName = candidates[0]![0];
    let dominantIntensity = candidates[0]![1].intensity;
    for (const [name, sig] of candidates) {
      if (sig.intensity > dominantIntensity) {
        dominantName = name;
        dominantIntensity = sig.intensity;
      }
    }
    result.dominantDrive = dominantName;
    result.maxIntensity = dominantIntensity;
  }

  result.summary = renderSummary(result);
  return result;
}

function renderSummary(p: DrivePressure): string {
  if (!p.dominantDrive) return 'no drive inputs supplied';
  const parts: string[] = [];
  if (p.resource) parts.push(`resource:${p.resource.label}(${p.resource.intensity.toFixed(2)})`);
  if (p.curiosity) parts.push(`curiosity:${p.curiosity.label}(${p.curiosity.intensity.toFixed(2)})`);
  if (p.reactivity) parts.push(`reactivity:${p.reactivity.label}(${p.reactivity.intensity.toFixed(2)})`);
  if (p.coherence) parts.push(`coherence:${p.coherence.label}(${p.coherence.intensity.toFixed(2)})`);
  return `dominant=${p.dominantDrive} (${p.maxIntensity.toFixed(2)}); ${parts.join(', ')}`.slice(0, 200);
}

/**
 * Render a multi-line, prompt-friendly pressure block.
 * Suitable for injection into agent system/user prompts.
 */
export function renderPressureBlock(p: DrivePressure): string {
  if (!p.dominantDrive) return '[drives: no inputs]';
  const lines = ['CURRENT DRIVE PRESSURES:'];
  if (p.resource) lines.push(`  resource: ${p.resource.label} (${p.resource.intensity.toFixed(2)}) — runway ${(p.resource.evidence['runwayCycles'] ?? 'unknown')} cycles`);
  if (p.curiosity) lines.push(`  curiosity: ${p.curiosity.label} (${p.curiosity.intensity.toFixed(2)}) — ${p.curiosity.evidence['unexploredCount']} unexplored areas`);
  if (p.reactivity) lines.push(`  reactivity: ${p.reactivity.label} (${p.reactivity.intensity.toFixed(2)}) — ${p.reactivity.evidence['pendingEventCount']} pending events`);
  if (p.coherence) lines.push(`  coherence: ${p.coherence.label} (${p.coherence.intensity.toFixed(2)}) — ${p.coherence.evidence['detectedMismatchCount']} detected mismatches`);
  lines.push(`  → DOMINANT: ${p.dominantDrive} at ${p.maxIntensity.toFixed(2)}`);
  return lines.join('\n');
}
