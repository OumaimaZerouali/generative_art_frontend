const BREATH_PERIOD_MIN = 3000;
const BREATH_PERIOD_MAX = 4500;
const BREATH_AMPLITUDE_BASE = 0.05;
const BREATH_DAMPEN_SPEED = 4.0;
const BREATH_DAMPEN_MIN = 0.3;

export class PresenceBreath {
  private readonly seed: number;
  private elapsedTime: number = 0;
  private currentBreathOffset: number = 0;
  private currentDampen: number = 1;
  private targetDampen: number = 1;
  private phaseDrift: number = 0;

  constructor(seed: number) {
    this.seed = seed;
    this.phaseDrift = (seed % 1000) / 1000 * Math.PI * 2;
  }

  update(deltaSeconds: number, isMoving: boolean): number {
    this.elapsedTime += deltaSeconds;

    this.targetDampen = isMoving ? BREATH_DAMPEN_MIN : 1;
    const dampenDiff = this.targetDampen - this.currentDampen;
    this.currentDampen += dampenDiff * Math.min(1, deltaSeconds * BREATH_DAMPEN_SPEED);

    this.currentBreathOffset = this.calculateBreathOffset();

    return this.currentBreathOffset * this.currentDampen;
  }

  private calculateBreathOffset(): number {
    const periodMinSec = BREATH_PERIOD_MIN / 1000;
    const periodMaxSec = BREATH_PERIOD_MAX / 1000;

    const periodVariation = this.slowNoise(this.elapsedTime * 0.1);
    const currentPeriod = periodMinSec + (periodMaxSec - periodMinSec) * periodVariation;

    const primaryPhase = (this.elapsedTime / currentPeriod) * Math.PI * 2;
    const primaryWave = Math.sin(primaryPhase + this.phaseDrift);

    const secondaryPeriod = currentPeriod * 1.618;
    const secondaryPhase = (this.elapsedTime / secondaryPeriod) * Math.PI * 2;
    const secondaryWave = Math.sin(secondaryPhase + this.phaseDrift * 1.3) * 0.2;

    const combinedWave = primaryWave + secondaryWave;
    const normalizedWave = combinedWave / 1.2;

    return normalizedWave * BREATH_AMPLITUDE_BASE;
  }

  private slowNoise(t: number): number {
    const a = Math.sin(t * 1.0 + this.seed * 0.1) * 0.5 + 0.5;
    const b = Math.sin(t * 1.618 + this.seed * 0.2) * 0.5 + 0.5;
    return (a + b) / 2;
  }

  getCurrentOffset(): number {
    return this.currentBreathOffset * this.currentDampen;
  }

  getDampenFactor(): number {
    return this.currentDampen;
  }
}
