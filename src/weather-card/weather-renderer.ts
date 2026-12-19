import { mdiSnowflake } from '@mdi/js';

interface EffectParticle {
  kind: ParticleKind;
  count: number;
  intensity: number;
}

const EFFECTS = {
  rainy: [{ kind: 'rain', count: 110, intensity: 1 }],
  pouring: [{ kind: 'rain', count: 220, intensity: 1.45 }],
  snowy: [{ kind: 'snow', count: 95, intensity: 1 }],
  'snowy-rainy': [
    { kind: 'rain', count: 80, intensity: 0.9 },
    { kind: 'snow', count: 50, intensity: 1.1 },
  ],
  hail: [{ kind: 'hail', count: 110, intensity: 1 }],
  'lightning-rainy': [{ kind: 'rain', count: 220, intensity: 1.45 }],
} satisfies Record<string, EffectParticle[]>;

type ParticleKind = 'rain' | 'snow' | 'hail';

interface Particle {
  kind: ParticleKind;
  positionX: number;
  positionY: number;
  velocityX: number;
  velocityY: number;
  size: number;
  layer: 0 | 1;
}

export class WeatherRenderer {
  private readonly context: CanvasRenderingContext2D;
  private readonly snowflakePath = new Path2D(mdiSnowflake);

  private width = 0;
  private height = 0;
  private mode: keyof typeof EFFECTS | undefined = undefined;
  private particles: Particle[] = [];
  private animationFrame: number | undefined = undefined;
  private lastTime = 0;

  constructor(private readonly canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('Could not acquire 2D canvas context.');
    }

    this.context = context;
  }

  private syncLoop(): void {
    const shouldRun = this.mode && this.width > 0 && this.height > 0;

    if (shouldRun && !this.animationFrame) {
      this.lastTime = 0;
      this.animationFrame = requestAnimationFrame(this.tick);
    } else if (!shouldRun) {
      this.stopLoop();
    }
  }

  private stopLoop(): void {
    if (!this.animationFrame) {
      return;
    }

    cancelAnimationFrame(this.animationFrame);
    this.animationFrame = undefined;
  }

  private initParticles(): void {
    this.particles = [];

    if (this.width <= 0 || this.height <= 0 || !this.mode) {
      return;
    }

    const areaScale = Math.max(
      0.5,
      Math.min(2.2, (this.width * this.height) / (1280 * 720)),
    );
    const spawns = EFFECTS[this.mode];

    for (const { kind, count, intensity } of spawns) {
      this.spawn(kind, Math.round(count * areaScale), intensity);
    }
  }

  private spawn(kind: ParticleKind, count: number, intensity: number): void {
    for (let index = 0; index < count; index++) {
      const layer: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
      this.spawnParticle(kind, layer, intensity);
    }
  }

  private spawnParticle(
    kind: ParticleKind,
    layer: 0 | 1,
    intensity: number,
  ): void {
    const depth = layer === 0 ? 0.72 : 1;
    let velocityX: number;
    let velocityY: number;
    let size: number;

    switch (kind) {
      case 'rain': {
        velocityX = (-55 - Math.random() * 45) * intensity * depth;
        velocityY = (560 + Math.random() * 320) * intensity * depth;
        size = (12 + Math.random() * 14) * depth;
        break;
      }
      case 'snow': {
        velocityX = (Math.random() - 0.5) * 14;
        velocityY = (28 + Math.random() * 42) * intensity * depth;
        size = (2.4 + Math.random() * 4.8) * depth;
        break;
      }
      case 'hail': {
        velocityX = (-90 - Math.random() * 60) * depth;
        velocityY = (650 + Math.random() * 280) * depth;
        size = (1.8 + Math.random() * 1.8) * depth;
        break;
      }
    }

    this.particles.push({
      kind,
      positionX: Math.random() * this.width,
      positionY: Math.random() * this.height,
      velocityX,
      velocityY,
      size,
      layer,
    });
  }

  // eslint-disable-next-line unicorn/consistent-class-member-order
  private readonly tick = (now: number): void => {
    const deltaTime =
      this.lastTime === 0 ? 0.016 : (now - this.lastTime) / 1000;
    this.lastTime = now;

    this.update(deltaTime);
    this.draw();

    this.animationFrame = requestAnimationFrame(this.tick);
  };

  private update(deltaTime: number): void {
    const width = this.width;
    const height = this.height;

    for (const particle of this.particles) {
      particle.positionX += particle.velocityX * deltaTime;
      particle.positionY += particle.velocityY * deltaTime;

      if (particle.positionY > height + 30) {
        particle.positionY = -30;
        particle.positionX = Math.random() * (width + 60) - 20;
      }

      if (particle.positionX < -40) {
        particle.positionX = width + 30;
      }

      if (particle.positionX > width + 50) {
        particle.positionX = -30;
      }
    }
  }

  private draw(): void {
    const context = this.context;
    context.clearRect(0, 0, this.width, this.height);

    // Batched rain streaks (2 depth layers)
    for (const layer of [0, 1] as const) {
      context.beginPath();
      let hasRain = false;

      for (const particle of this.particles) {
        if (particle.kind !== 'rain' || particle.layer !== layer) continue;
        hasRain = true;
        context.moveTo(particle.positionX, particle.positionY);
        context.lineTo(
          particle.positionX + particle.velocityX * 0.024,
          particle.positionY + particle.size,
        );
      }

      if (!hasRain) {
        continue;
      }

      context.strokeStyle =
        layer === 0 ? 'rgba(174, 214, 255, 0.28)' : 'rgba(195, 225, 255, 0.55)';
      context.lineWidth = layer === 0 ? 1 : 1.4;
      context.stroke();
    }

    const snowflakes = [new Path2D(), new Path2D()];
    const snowLayerPopulated = [false, false];
    for (const particle of this.particles) {
      if (particle.kind !== 'snow') continue;

      const scale = particle.size / 12;
      snowflakes[particle.layer].addPath(this.snowflakePath, {
        a: scale,
        b: 0,
        c: 0,
        d: scale,
        e: particle.positionX - particle.size,
        f: particle.positionY - particle.size,
      });
      snowLayerPopulated[particle.layer] = true;
    }

    for (const layer of [0, 1] as const) {
      if (!snowLayerPopulated[layer]) continue;

      context.fillStyle =
        layer === 0 ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.8)';
      context.fill(snowflakes[layer]);
    }

    // Batched hail circles (2 depth layers)
    for (const layer of [0, 1] as const) {
      context.beginPath();
      let hasHail = false;
      for (const particle of this.particles) {
        if (particle.kind !== 'hail' || particle.layer !== layer) continue;
        hasHail = true;
        context.moveTo(particle.positionX + particle.size, particle.positionY);
        context.arc(
          particle.positionX,
          particle.positionY,
          particle.size,
          0,
          Math.PI * 2,
        );
      }

      if (!hasHail) {
        continue;
      }

      context.fillStyle =
        layer === 0 ? 'rgba(215, 235, 255, 0.55)' : 'rgba(235, 246, 255, 0.88)';
      context.fill();
    }
  }

  public resize(width: number, height: number): void {
    if (width <= 0 || height <= 0) {
      return;
    }

    if (width === this.width && height === this.height) {
      return;
    }

    this.width = width;
    this.height = height;

    this.canvas.width = Math.round(width);
    this.canvas.height = Math.round(height);
    this.initParticles();
    this.syncLoop();
  }

  public setCondition(condition: string): void {
    if (!Object.hasOwn(EFFECTS, condition) || condition === this.mode) {
      return;
    }

    this.mode = condition as keyof typeof EFFECTS;
    this.initParticles();
    this.syncLoop();
  }

  public destroy(): void {
    this.stopLoop();
  }
}
