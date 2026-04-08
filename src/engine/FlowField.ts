import * as THREE from 'three';
import { SimplexNoise } from './Noise';
import { FlowField as FlowFieldDefinition, FlowFieldType } from '../world/types';

export class FlowField {
  private readonly noise: SimplexNoise;
  private readonly scale: number;
  private readonly strength: number;
  private readonly type: FlowFieldType;

  constructor(definition: FlowFieldDefinition, seed: number) {
    this.noise = new SimplexNoise(seed);
    this.scale = definition.scale;
    this.strength = definition.strength;
    this.type = definition.type;
  }

  getVector(
    position: THREE.Vector3,
    driftBias?: { x: number; z: number }
  ): THREE.Vector3 {
    const smoothScale = this.scale * 0.3;
    const x = position.x * smoothScale;
    const y = position.y * smoothScale;
    const z = position.z * smoothScale;

    let vx: number, vy: number, vz: number;

    switch (this.type) {
      case 'CURL_NOISE':
        vx = this.noise.noise3D(x, y + 31.7, z) - this.noise.noise3D(x, y - 31.7, z);
        vy = this.noise.noise3D(x + 47.3, y, z) - this.noise.noise3D(x - 47.3, y, z);
        vz = this.noise.noise3D(x, y, z + 67.1) - this.noise.noise3D(x, y, z - 67.1);
        break;

      case 'PERLIN_NOISE':
      case 'SIMPLEX_NOISE':
        vx = this.noise.noise3D(x, y, z);
        vy = this.noise.noise3D(x + 17.3, y + 31.1, z + 47.7) * 0.5;
        vz = this.noise.noise3D(x + 89.2, y + 67.4, z + 23.9);
        break;

      case 'VECTOR_NOISE':
        vx = this.noise.fbm3D(x, y, z, 2, 2, 0.4);
        vy = this.noise.fbm3D(x + 13.7, y + 29.3, z + 41.1, 2, 2, 0.4) * 0.5;
        vz = this.noise.fbm3D(x + 73.9, y + 53.7, z + 17.3, 2, 2, 0.4);
        break;

      case 'RANDOM':
      default:
        vx = this.noise.noise3D(x * 0.7, y * 0.7, z * 0.7);
        vy = this.noise.noise3D(x * 0.7 + 100, y * 0.7 + 100, z * 0.7 + 100) * 0.4;
        vz = this.noise.noise3D(x * 0.7 + 200, y * 0.7 + 200, z * 0.7 + 200);
        break;
    }

    const vector = new THREE.Vector3(vx, vy, vz);

    if (driftBias) {
      vector.x += driftBias.x;
      vector.z += driftBias.z;
    }

    if (vector.length() > 0) {
      vector.normalize();
    }
    return vector.multiplyScalar(this.strength);
  }

  getScalar(position: THREE.Vector3): number {
    const x = position.x * this.scale;
    const y = position.y * this.scale;
    const z = position.z * this.scale;

    return this.noise.fbm3D(x, y, z, 4) * this.strength;
  }
}

export class FlowFieldManager {
  private readonly fields: FlowField[] = [];

  constructor(definitions: readonly FlowFieldDefinition[], baseSeed: number) {
    definitions.forEach((def, index) => {
      this.fields.push(new FlowField(def, baseSeed + index * 1000));
    });
  }

  getCombinedVector(
    position: THREE.Vector3,
    driftBias?: { x: number; z: number }
  ): THREE.Vector3 {
    if (this.fields.length === 0) {
      return new THREE.Vector3(0, 0, 0);
    }

    const combined = new THREE.Vector3(0, 0, 0);
    for (const field of this.fields) {
      combined.add(field.getVector(position, driftBias));
    }

    return combined.divideScalar(this.fields.length);
  }

  getPrimary(): FlowField | undefined {
    return this.fields[0];
  }
}
