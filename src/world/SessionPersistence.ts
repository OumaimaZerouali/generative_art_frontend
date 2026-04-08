const STORAGE_KEY_PREFIX = 'gaw_session_';

export interface CameraState {
  readonly positionX: number;
  readonly positionY: number;
  readonly positionZ: number;
  readonly pitch: number;
  readonly yaw: number;
  readonly cameraDistance: number;
}

export interface SessionState {
  readonly worldId: string;
  readonly camera: CameraState;
  readonly timePhase: number;
  readonly lastVisit: number;
}

export class SessionPersistence {
  private readonly worldId: string;
  private readonly storageKey: string;

  constructor(worldId: string) {
    this.worldId = worldId;
    this.storageKey = `${STORAGE_KEY_PREFIX}${worldId}`;
  }

  save(camera: CameraState, timePhase: number): void {
    const state: SessionState = {
      worldId: this.worldId,
      camera,
      timePhase,
      lastVisit: Date.now(),
    };

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(state));
    } catch {
      // storage full or disabled
    }
  }

  restore(): SessionState | null {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return null;

      const state = JSON.parse(stored) as SessionState;

      if (state.worldId !== this.worldId) return null;
      if (!this.isValidCameraState(state.camera)) return null;

      return state;
    } catch {
      return null;
    }
  }

  hasSession(): boolean {
    return this.restore() !== null;
  }

  clear(): void {
    try {
      localStorage.removeItem(this.storageKey);
    } catch {
      // fail silently
    }
  }

  private isValidCameraState(camera: unknown): camera is CameraState {
    if (!camera || typeof camera !== 'object') return false;

    const c = camera as Record<string, unknown>;
    return (
      typeof c.positionX === 'number' &&
      typeof c.positionY === 'number' &&
      typeof c.positionZ === 'number' &&
      typeof c.pitch === 'number' &&
      typeof c.yaw === 'number' &&
      typeof c.cameraDistance === 'number' &&
      Number.isFinite(c.positionX) &&
      Number.isFinite(c.positionY) &&
      Number.isFinite(c.positionZ) &&
      Number.isFinite(c.pitch) &&
      Number.isFinite(c.yaw) &&
      Number.isFinite(c.cameraDistance)
    );
  }
}
