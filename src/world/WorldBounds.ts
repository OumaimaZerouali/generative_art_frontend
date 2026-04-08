import * as THREE from 'three';
import { WorldBounds as BoundsDefinition } from './types';

export class WorldBounds {
  private bounds: BoundsDefinition;
  private softMargin: number;

  constructor(bounds: BoundsDefinition) {
    this.bounds = bounds;
    this.softMargin = Math.min(bounds.x, bounds.y, bounds.z) * 0.1;
  }

  constrain(position: THREE.Vector3): THREE.Vector3 {
    const result = position.clone();
    result.x = this.softConstrain(result.x, this.bounds.x);
    result.z = this.softConstrain(result.z, this.bounds.z);
    result.y = Math.max(0, Math.min(this.bounds.y, result.y));
    return result;
  }

  private softConstrain(value: number, limit: number): number {
    const edge = limit - this.softMargin;

    if (Math.abs(value) <= edge) {
      return value;
    }

    const overflow = Math.abs(value) - edge;
    const maxOverflow = this.softMargin;
    const pushback = this.softMargin * (1 - Math.exp(-overflow / maxOverflow * 2));

    if (value > 0) {
      return edge + (this.softMargin - pushback);
    } else {
      return -(edge + (this.softMargin - pushback));
    }
  }

  isInBounds(position: THREE.Vector3): boolean {
    return (
      Math.abs(position.x) <= this.bounds.x &&
      position.y >= 0 &&
      position.y <= this.bounds.y &&
      Math.abs(position.z) <= this.bounds.z
    );
  }

  getCenter(): THREE.Vector3 {
    return new THREE.Vector3(0, this.bounds.y / 2, 0);
  }

  getSafeSpawnPosition(): THREE.Vector3 {
    return new THREE.Vector3(0, 0, 0);
  }

  getDimensions(): BoundsDefinition {
    return { ...this.bounds };
  }
}
