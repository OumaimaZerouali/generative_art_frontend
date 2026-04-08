import * as THREE from 'three';
import { WorldDefinition, WorldBounds as Bounds } from './types';
import { FlowFieldManager } from '../engine/FlowField';
import { WorldTime } from '../engine/WorldTime';
import { LineFieldGenerator } from './LineFieldGenerator';

export class WorldInterpreter {
  private readonly scene: THREE.Scene;
  private readonly flowFields: FlowFieldManager;
  private readonly palette: readonly string[];
  private readonly seed: number;
  private lineGenerator: LineFieldGenerator | null = null;

  constructor(scene: THREE.Scene, world: WorldDefinition) {
    this.scene = scene;
    this.flowFields = new FlowFieldManager(world.flowFields, world.seed);
    this.palette = world.palette;
    this.seed = world.seed;
  }

  interpret(world: WorldDefinition): void {
    const bounds = world.bounds;
    this.createGroundReference(bounds);
    this.generateLineField(world, bounds);
  }

  update(worldTime: WorldTime): void {
    if (this.lineGenerator) {
      this.lineGenerator.update(worldTime);
    }
  }

  private createGroundReference(bounds: Bounds): void {
    const gridSize = Math.max(bounds.x, bounds.z) * 2;

    const baseColor =
      this.palette.length > 0
        ? new THREE.Color(this.palette[0])
        : new THREE.Color(0x4a4a6a);

    const grid = new THREE.GridHelper(
      gridSize,
      30,
      baseColor.clone().multiplyScalar(0.05),
      baseColor.clone().multiplyScalar(0.02)
    );
    grid.position.y = 0;
    this.scene.add(grid);
  }

  private generateLineField(world: WorldDefinition, bounds: Bounds): void {
    let density = 0.5;

    if (world.geometryFields && world.geometryFields.length > 0) {
      density =
        world.geometryFields.reduce(
          (sum, field) => sum + field.density,
          0
        ) / world.geometryFields.length;
    }

    this.lineGenerator = new LineFieldGenerator(
      this.scene,
      this.flowFields,
      bounds,
      this.seed,
      this.palette
    );

    this.lineGenerator.generate(density);
  }
}
