import * as THREE from 'three';
import { WorldBounds } from './types';
import { FlowFieldManager } from '../engine/FlowField';
import { SeededRandom } from '../engine/Determinism';
import { WorldTime } from '../engine/WorldTime';

interface LineFieldConfig {
  readonly lineCount: number;
  readonly stepsPerLine: number;
  readonly stepSize: number;
  readonly baseOpacity: number;
}

interface LineData {
  readonly line: THREE.Line;
  readonly geometry: THREE.BufferGeometry;
  readonly originalPositions: Float32Array;
  readonly startPosition: THREE.Vector3;
  readonly material: THREE.LineBasicMaterial;
}

export class LineFieldGenerator {
  private readonly scene: THREE.Scene;
  private readonly flowFields: FlowFieldManager;
  private readonly bounds: WorldBounds;
  private readonly seed: number;
  private readonly palette: readonly string[];
  private readonly lines: LineData[] = [];

  constructor(
    scene: THREE.Scene,
    flowFields: FlowFieldManager,
    bounds: WorldBounds,
    seed: number,
    palette: readonly string[]
  ) {
    this.scene = scene;
    this.flowFields = flowFields;
    this.bounds = bounds;
    this.seed = seed;
    this.palette = palette;
  }

  generate(density: number): void {
    const config = this.calculateConfig(density);
    const random = new SeededRandom(this.seed);

    for (let i = 0; i < config.lineCount; i++) {
      this.generateSingleLine(random, config, i);
    }
  }

  update(worldTime: WorldTime): void {
    const driftBias = worldTime.getDriftBias();
    const breathFactor = worldTime.getBreathFactor();

    for (const lineData of this.lines) {
      this.updateLine(lineData, driftBias, breathFactor);
    }
  }

  private updateLine(
    lineData: LineData,
    driftBias: { x: number; z: number },
    breathFactor: number
  ): void {
    const positions = lineData.geometry.attributes.position.array as Float32Array;
    const original = lineData.originalPositions;
    const displacementScale = 0.008;

    for (let i = 0; i < positions.length; i += 3) {
      const vertexIndex = i / 3;
      const wavePhase = vertexIndex * 0.1;
      const waveInfluence = Math.sin(wavePhase) * 0.5 + 0.5;

      positions[i] = original[i] + driftBias.x * displacementScale * waveInfluence;
      positions[i + 1] = original[i + 1];
      positions[i + 2] = original[i + 2] + driftBias.z * displacementScale * waveInfluence;
    }

    lineData.geometry.attributes.position.needsUpdate = true;

    const baseOpacity = lineData.material.userData.baseOpacity || lineData.material.opacity;
    lineData.material.opacity = baseOpacity * breathFactor;
  }

  private calculateConfig(density: number): LineFieldConfig {
    const lineCount = Math.floor(200 + density * 300);
    const stepsPerLine = 60;
    const stepSize = 0.6;
    const baseOpacity = 0.5;

    return {
      lineCount,
      stepsPerLine,
      stepSize,
      baseOpacity,
    };
  }

  private calculateDensityFactor(position: THREE.Vector3): number {
    const centerDistance = Math.sqrt(
      position.x * position.x + position.z * position.z
    );
    const maxDistance = Math.sqrt(
      this.bounds.x * this.bounds.x + this.bounds.z * this.bounds.z
    );
    const distanceRatio = centerDistance / maxDistance;

    const random = new SeededRandom(this.seed + position.x * 100 + position.z * 10);
    const variation = random.range(0.3, 1.0);
    const baseDensity = Math.pow(1.0 - distanceRatio * 0.8, 2.0);

    return baseDensity * variation;
  }

  private generateSingleLine(
    random: SeededRandom,
    config: LineFieldConfig,
    index: number
  ): void {
    const points: THREE.Vector3[] = [];

    const startPos = new THREE.Vector3(
      random.range(-this.bounds.x * 0.9, this.bounds.x * 0.9),
      random.range(0.2, Math.min(6, this.bounds.y * 0.3)),
      random.range(-this.bounds.z * 0.9, this.bounds.z * 0.9)
    );

    const densityFactor = this.calculateDensityFactor(startPos);
    if (random.next() > densityFactor) {
      return;
    }

    let currentPos = startPos.clone();
    points.push(currentPos.clone());

    for (let step = 0; step < config.stepsPerLine; step++) {
      const flowVector = this.flowFields.getCombinedVector(currentPos);

      if (flowVector.length() < 0.001) {
        break;
      }

      const nextPos = currentPos.clone().add(
        flowVector.normalize().multiplyScalar(config.stepSize)
      );

      if (!this.isInBounds(nextPos)) {
        break;
      }

      currentPos = nextPos;
      points.push(currentPos.clone());
    }

    if (points.length < 3) {
      return;
    }

    this.createLine(points, config, startPos);
  }

  private createLine(
    points: THREE.Vector3[],
    config: LineFieldConfig,
    startPosition: THREE.Vector3
  ): void {
    const geometry = new THREE.BufferGeometry().setFromPoints(points);

    const positions = geometry.attributes.position.array as Float32Array;
    const originalPositions = new Float32Array(positions.length);
    originalPositions.set(positions);

    const color = this.calculateColor(points);
    const opacity = config.baseOpacity * (0.6 + Math.random() * 0.4);

    const material = new THREE.LineBasicMaterial({
      color: color,
      transparent: true,
      opacity: opacity,
      linewidth: 1,
    });

    material.userData.baseOpacity = opacity;

    const line = new THREE.Line(geometry, material);
    this.scene.add(line);

    this.lines.push({
      line,
      geometry,
      originalPositions,
      startPosition,
      material,
    });
  }

  private calculateColor(points: THREE.Vector3[]): THREE.Color {
    if (this.palette.length === 0) {
      return new THREE.Color(0x4a4a6a);
    }

    const startPoint = points[0];
    const endPoint = points[points.length - 1];

    const direction = new THREE.Vector3()
      .subVectors(endPoint, startPoint)
      .normalize();

    const heightFactor = Math.min(1, Math.max(0, startPoint.y / this.bounds.y));

    const distanceFromCenter = Math.sqrt(
      startPoint.x * startPoint.x + startPoint.z * startPoint.z
    );
    const maxDistance = Math.sqrt(
      this.bounds.x * this.bounds.x + this.bounds.z * this.bounds.z
    );
    const distanceFactor = distanceFromCenter / maxDistance;

    const combinedFactor = (heightFactor + distanceFactor + Math.abs(direction.y)) / 3;
    const paletteIndex = Math.floor(combinedFactor * (this.palette.length - 1));

    const baseColor = new THREE.Color(this.palette[paletteIndex]);

    const hsl = { h: 0, s: 0, l: 0 };
    baseColor.getHSL(hsl);
    hsl.s *= 0.8;
    hsl.l = 0.4 + hsl.l * 0.4;
    baseColor.setHSL(hsl.h, hsl.s, hsl.l);

    return baseColor;
  }

  private isInBounds(position: THREE.Vector3): boolean {
    return (
      Math.abs(position.x) < this.bounds.x &&
      position.y > 0 &&
      position.y < this.bounds.y &&
      Math.abs(position.z) < this.bounds.z
    );
  }
}
