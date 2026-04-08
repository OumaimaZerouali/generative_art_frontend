const DRIFT_CYCLE_DURATION = 600;

export class WorldTime {
  private readonly seed: number;
  private elapsedTime: number = 0;

  constructor(seed: number) {
    this.seed = seed;
  }

  tick(deltaSeconds: number): void {
    this.elapsedTime += deltaSeconds;
  }

  getDriftPhase(): number {
    const basePhase = this.elapsedTime / DRIFT_CYCLE_DURATION;
    const seedOffset = (this.seed % 1000) / 1000;
    const phase1 = Math.sin(basePhase * Math.PI * 2 + seedOffset * Math.PI);
    const phase2 = Math.sin(basePhase * Math.PI * 0.7 + seedOffset * Math.PI * 1.3);
    return (phase1 * 0.6 + phase2 * 0.4 + 1) / 2;
  }

  getDriftBias(): { x: number; z: number } {
    const phase = this.getDriftPhase();
    const angle = phase * Math.PI * 2;
    const amplitude = 0.08;
    return {
      x: Math.cos(angle) * amplitude,
      z: Math.sin(angle) * amplitude,
    };
  }

  getBreathFactor(): number {
    const breathPhase = this.elapsedTime / 900;
    const seedOffset = (this.seed % 500) / 500;
    return 1 + Math.sin(breathPhase * Math.PI * 2 + seedOffset) * 0.03;
  }

  getElapsedTime(): number {
    return this.elapsedTime;
  }

  getNoiseTime(): number {
    return this.elapsedTime * 0.001;
  }
}
