import * as THREE from 'three';

const PRESENCE_HEIGHT = 1.6;
const PRESENCE_RADIUS = 0.25;
const PRESENCE_BODY_HEIGHT = 1.2;

const FADE_START_DISTANCE = 1.5;
const FADE_END_DISTANCE = 0.5;
const OPACITY_MAX = 0.6;

export class Presence {
  private readonly group: THREE.Group;
  private readonly mesh: THREE.Mesh;
  private readonly material: THREE.MeshBasicMaterial;

  private readonly position: THREE.Vector3 = new THREE.Vector3();

  private currentOpacity: number = 0;
  private targetOpacity: number = 0;

  constructor(scene: THREE.Scene, palette: readonly string[]) {
    this.group = new THREE.Group();

    const geometry = new THREE.CapsuleGeometry(
      PRESENCE_RADIUS,
      PRESENCE_BODY_HEIGHT,
      4,
      8
    );

    const baseColor = this.calculateColor(palette);

    this.material = new THREE.MeshBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.position.y = PRESENCE_BODY_HEIGHT / 2 + PRESENCE_RADIUS;

    this.group.add(this.mesh);
    scene.add(this.group);
  }

  private calculateColor(palette: readonly string[]): THREE.Color {
    if (palette.length === 0) {
      return new THREE.Color(0x3a3a4a);
    }

    const paletteIndex = Math.floor(palette.length / 2);
    const baseColor = new THREE.Color(palette[paletteIndex]);

    const hsl = { h: 0, s: 0, l: 0 };
    baseColor.getHSL(hsl);
    hsl.s *= 0.3;
    hsl.l = 0.25 + hsl.l * 0.2;
    baseColor.setHSL(hsl.h, hsl.s, hsl.l);

    return baseColor;
  }

  update(
    focusPosition: THREE.Vector3,
    cameraPosition: THREE.Vector3,
    yaw: number,
    breathOffset: number = 0
  ): void {
    this.position.copy(focusPosition);
    this.position.y = 0;
    this.group.position.copy(this.position);

    this.mesh.position.y = PRESENCE_BODY_HEIGHT / 2 + PRESENCE_RADIUS + breathOffset;

    this.group.rotation.y = yaw;

    const distance = cameraPosition.distanceTo(
      new THREE.Vector3(focusPosition.x, PRESENCE_HEIGHT, focusPosition.z)
    );

    if (distance < FADE_END_DISTANCE) {
      this.targetOpacity = 0;
    } else if (distance < FADE_START_DISTANCE) {
      const t = (distance - FADE_END_DISTANCE) / (FADE_START_DISTANCE - FADE_END_DISTANCE);
      this.targetOpacity = t * OPACITY_MAX;
    } else {
      this.targetOpacity = OPACITY_MAX;
    }

    const opacitySpeed = 3;
    const opacityDelta = this.targetOpacity - this.currentOpacity;
    this.currentOpacity += opacityDelta * Math.min(1, opacitySpeed * 0.016);

    this.material.opacity = this.currentOpacity;
    this.mesh.visible = this.currentOpacity > 0.01;
  }

  getEyeHeight(): number {
    return PRESENCE_HEIGHT;
  }

  getPosition(): THREE.Vector3 {
    return this.position.clone();
  }

  isVisible(): boolean {
    return this.currentOpacity > 0.01;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
