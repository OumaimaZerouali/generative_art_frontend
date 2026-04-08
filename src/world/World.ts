import { WorldDefinition } from './types';
import { WorldScene } from './WorldScene';
import { WorldInterpreter } from './WorldInterpreter';
import { CameraController } from './CameraController';
import { WorldBounds } from './WorldBounds';
import { Presence } from './Presence';
import { SessionPersistence } from './SessionPersistence';
import { WorldTime } from '../engine/WorldTime';

const SESSION_SAVE_INTERVAL = 5;

export class World {
  private readonly scene: WorldScene;
  private readonly interpreter: WorldInterpreter;
  private readonly camera: CameraController;
  private readonly bounds: WorldBounds;
  private readonly definition: WorldDefinition;
  private readonly worldTime: WorldTime;
  private readonly presence: Presence;
  private readonly session: SessionPersistence;
  private timeSinceLastSave: number = 0;

  private constructor(
    definition: WorldDefinition,
    scene: WorldScene,
    interpreter: WorldInterpreter,
    camera: CameraController,
    bounds: WorldBounds,
    worldTime: WorldTime,
    presence: Presence,
    session: SessionPersistence
  ) {
    this.definition = definition;
    this.scene = scene;
    this.interpreter = interpreter;
    this.camera = camera;
    this.bounds = bounds;
    this.worldTime = worldTime;
    this.presence = presence;
    this.session = session;
  }

  static create(definition: WorldDefinition, container: HTMLElement): World {
    const scene = new WorldScene(container);
    scene.configure(definition);

    const bounds = new WorldBounds(definition.bounds);

    const camera = new CameraController(
      scene.camera,
      scene.renderer.domElement,
      definition.seed
    );

    const session = new SessionPersistence(definition.id);
    const previousSession = session.restore();

    if (previousSession) {
      camera.restoreCameraState(previousSession.camera);
    } else {
      const spawnPosition = bounds.getSafeSpawnPosition();
      camera.setPosition(spawnPosition.x, spawnPosition.y, spawnPosition.z);
    }

    const interpreter = new WorldInterpreter(scene.scene, definition);
    interpreter.interpret(definition);

    const worldTime = new WorldTime(definition.seed);
    const presence = new Presence(scene.scene, definition.palette);

    const world = new World(
      definition,
      scene,
      interpreter,
      camera,
      bounds,
      worldTime,
      presence,
      session
    );

    scene.onUpdate((delta) => {
      world.update(delta);
    });

    return world;
  }

  private update(delta: number): void {
    this.worldTime.tick(delta);
    this.camera.update(delta);

    const position = this.camera.getPosition();
    const constrained = this.bounds.constrain(position);

    if (!position.equals(constrained)) {
      this.camera.setPosition(constrained.x, constrained.y, constrained.z);
    }

    this.interpreter.update(this.worldTime);

    this.presence.update(
      this.camera.getPosition(),
      this.camera.getCameraPosition(),
      this.camera.getYaw(),
      this.camera.getBreathOffset()
    );

    this.timeSinceLastSave += delta;
    if (this.timeSinceLastSave >= SESSION_SAVE_INTERVAL) {
      this.saveSession();
      this.timeSinceLastSave = 0;
    }
  }

  private saveSession(): void {
    this.session.save(
      this.camera.getCameraState(),
      this.worldTime.getElapsedTime()
    );
  }

  start(): void {
    this.scene.start();
  }

  pause(): void {
    this.scene.pause();
  }

  dispose(): void {
    this.saveSession();
    this.presence.dispose();
    this.scene.dispose();
  }

  getId(): string {
    return this.definition.id;
  }
}
