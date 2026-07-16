import type { Lang } from './i18n';
import type { PhysicsTuning } from './physics';

export type SurfaceType = 'asphalt' | 'cement' | 'dirt' | 'grass' | 'sand' | 'mud' | 'ice';

export interface SurfaceModifiers {
  accelMultiplier: number;
  brakeMultiplier: number;
  steerMultiplier: number;
  curveDriftMultiplier: number;
  topSpeedMultiplier: number;
}

export interface SurfaceVisual {
  roadColorA: string;
  roadColorB: string;
  rumbleColorA: string;
  rumbleColorB: string;
}

export interface SurfaceSpec {
  id: SurfaceType;
  name: Record<Lang, string>;
  modifiers: SurfaceModifiers;
  visual: SurfaceVisual;
}

export const SURFACES: SurfaceSpec[] = [
  {
    id: 'asphalt',
    name: { 'pt-BR': 'Asfalto', en: 'Asphalt', es: 'Asfalto' },
    modifiers: { accelMultiplier: 1, brakeMultiplier: 1, steerMultiplier: 1, curveDriftMultiplier: 1, topSpeedMultiplier: 1 },
    visual: { roadColorA: '#5a5a63', roadColorB: '#4f4f57', rumbleColorA: '#d5d5d5', rumbleColorB: '#c0272c' },
  },
  {
    id: 'cement',
    name: { 'pt-BR': 'Cimento', en: 'Cement', es: 'Cemento' },
    modifiers: { accelMultiplier: 1, brakeMultiplier: 1.08, steerMultiplier: 1, curveDriftMultiplier: 0.95, topSpeedMultiplier: 1 },
    visual: { roadColorA: '#8a8a92', roadColorB: '#7d7d85', rumbleColorA: '#e8e8e8', rumbleColorB: '#c0272c' },
  },
  {
    id: 'dirt',
    name: { 'pt-BR': 'Terra', en: 'Dirt', es: 'Tierra' },
    modifiers: { accelMultiplier: 0.9, brakeMultiplier: 0.85, steerMultiplier: 0.9, curveDriftMultiplier: 1.2, topSpeedMultiplier: 0.95 },
    visual: { roadColorA: '#8a6a45', roadColorB: '#7a5c3a', rumbleColorA: '#c9a06a', rumbleColorB: '#5a3f22' },
  },
  {
    id: 'grass',
    name: { 'pt-BR': 'Grama', en: 'Grass', es: 'Césped' },
    modifiers: { accelMultiplier: 0.85, brakeMultiplier: 0.8, steerMultiplier: 0.85, curveDriftMultiplier: 1.25, topSpeedMultiplier: 0.92 },
    visual: { roadColorA: '#4a9a4f', roadColorB: '#3f8a44', rumbleColorA: '#e8e8c0', rumbleColorB: '#3f7a3f' },
  },
  {
    id: 'sand',
    name: { 'pt-BR': 'Areia', en: 'Sand', es: 'Arena' },
    modifiers: { accelMultiplier: 0.65, brakeMultiplier: 0.95, steerMultiplier: 0.75, curveDriftMultiplier: 1.3, topSpeedMultiplier: 0.8 },
    visual: { roadColorA: '#e0c375', roadColorB: '#d1b165', rumbleColorA: '#fff2c9', rumbleColorB: '#9c7d3a' },
  },
  {
    id: 'mud',
    name: { 'pt-BR': 'Barro', en: 'Mud', es: 'Barro' },
    modifiers: { accelMultiplier: 0.7, brakeMultiplier: 0.75, steerMultiplier: 0.65, curveDriftMultiplier: 1.45, topSpeedMultiplier: 0.85 },
    visual: { roadColorA: '#5a4030', roadColorB: '#4a3526', rumbleColorA: '#8a6a45', rumbleColorB: '#2a1f18' },
  },
  {
    id: 'ice',
    name: { 'pt-BR': 'Gelo', en: 'Ice', es: 'Hielo' },
    modifiers: { accelMultiplier: 0.8, brakeMultiplier: 0.6, steerMultiplier: 0.7, curveDriftMultiplier: 1.6, topSpeedMultiplier: 1.05 },
    visual: { roadColorA: '#dfeef5', roadColorB: '#cfe6f0', rumbleColorA: '#ffffff', rumbleColorB: '#3a6a8a' },
  },
];

/** Produces a surface-scaled copy of the base tuning; never mutates `base`. */
export function applySurface(base: PhysicsTuning, modifiers: SurfaceModifiers): PhysicsTuning {
  return {
    ...base,
    ACCEL_PER_SEC: base.ACCEL_PER_SEC * modifiers.accelMultiplier,
    BRAKE_PER_SEC: base.BRAKE_PER_SEC * modifiers.brakeMultiplier,
    STEER_UNITS_PER_SEC: base.STEER_UNITS_PER_SEC * modifiers.steerMultiplier,
    CURVE_DRIFT_STRENGTH: base.CURVE_DRIFT_STRENGTH * modifiers.curveDriftMultiplier,
    DISTANCE_UNITS_PER_SEC_AT_MAX: base.DISTANCE_UNITS_PER_SEC_AT_MAX * modifiers.topSpeedMultiplier,
    MAX_SPEED_KMH: base.MAX_SPEED_KMH * modifiers.topSpeedMultiplier,
  };
}

const SURFACE_BY_ID = Object.fromEntries(SURFACES.map((s) => [s.id, s])) as Record<SurfaceType, SurfaceSpec>;

export function getSurface(id: SurfaceType): SurfaceSpec {
  return SURFACE_BY_ID[id];
}

/** Picks a random surface different from `current` (when there's more than one to choose from). */
export function pickNextSurface(current: SurfaceType, rng: () => number = Math.random): SurfaceType {
  const candidates = SURFACES.filter((s) => s.id !== current);
  if (candidates.length === 0) return current;
  return candidates[Math.floor(rng() * candidates.length)].id;
}

export interface SurfaceCycleState {
  surface: SurfaceType;
  elapsedSeconds: number;
  elapsedDistanceUnits: number;
}

/**
 * Pure "should the track surface change now" decision: every `changeAfterSeconds` of
 * real time OR `changeAfterDistanceUnits` of travel, whichever comes first, swaps to a
 * new (different) surface and resets both accumulators. No canvas, no DOM, so this is
 * cheap to unit test independent of the render loop.
 */
export function advanceSurfaceCycle(
  state: SurfaceCycleState,
  dt: number,
  distanceDelta: number,
  changeAfterSeconds: number,
  changeAfterDistanceUnits: number,
  rng: () => number = Math.random,
): { next: SurfaceCycleState; changed: boolean } {
  const elapsedSeconds = state.elapsedSeconds + dt;
  const elapsedDistanceUnits = state.elapsedDistanceUnits + distanceDelta;

  if (elapsedSeconds >= changeAfterSeconds || elapsedDistanceUnits >= changeAfterDistanceUnits) {
    return {
      next: { surface: pickNextSurface(state.surface, rng), elapsedSeconds: 0, elapsedDistanceUnits: 0 },
      changed: true,
    };
  }

  return { next: { surface: state.surface, elapsedSeconds, elapsedDistanceUnits }, changed: false };
}
