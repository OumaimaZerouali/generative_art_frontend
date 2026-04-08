/**
 * World Definition Types
 *
 * These types mirror the backend's WorldDefinition schema.
 * They are immutable once loaded - the backend defines what exists,
 * the frontend defines how it feels.
 */

export type FlowFieldType =
  | 'VECTOR_NOISE'
  | 'PERLIN_NOISE'
  | 'CURL_NOISE'
  | 'SIMPLEX_NOISE'
  | 'RANDOM';

export interface FlowField {
  readonly type: FlowFieldType;
  readonly scale: number;
  readonly strength: number;
  readonly fieldSeed: number;
}

export interface GeometryField {
  readonly type: string;
  readonly density: number;
  readonly size: number;
}

export interface AmbientSettings {
  readonly lightIntensity: number;
  readonly fogDensity: number;
  readonly motionNoise: number;
}

export interface WorldBounds {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface Point3D {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly color: string;
  readonly size: number;
}

export interface Line3D {
  readonly vertices: readonly Point3D[];
  readonly color: string;
  readonly width: number;
}

export interface PatternParameters {
  readonly iterations: number;
  readonly scale: number;
  readonly complexity: number;
  readonly rule: string | null;
}

export type PatternType =
  | 'FLOW_LINES'
  | 'L_SYSTEM'
  | 'VORONOI'
  | 'SPIROGRAPH'
  | 'WAVE_INTERFERENCE'
  | 'CELLULAR_AUTOMATA'
  | 'FRACTAL'
  | 'PARTICLE_SYSTEM'
  | 'REACTION_DIFFUSION'
  | 'CONCENTRIC'
  | 'GEOMETRIC_GRID';

export interface Pattern {
  readonly type: PatternType;
  readonly points: readonly Point3D[];
  readonly lines: readonly Line3D[];
  readonly parameters: PatternParameters;
}

export interface WorldDefinition {
  readonly id: string;
  readonly seed: number;
  readonly palette: readonly string[];
  readonly flowFields: readonly FlowField[];
  readonly geometryFields: readonly GeometryField[];
  readonly ambient: AmbientSettings;
  readonly bounds: WorldBounds;
  readonly pattern?: Pattern;
}

