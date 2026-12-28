import {
  LitElement,
  html,
  css,
  CSSResult,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { customElement, property } from 'lit/decorators.js';
import {
  HomeAssistant,
  LovelaceConfigForm,
  LovelaceGridOptions,
} from '../utilities/types.js';
import { WeatherRenderer } from './weather-renderer.js';

export interface WeatherCardConfig {
  forecast: string;
}

@customElement('weather-card')
export class WeatherCard extends LitElement {
  static styles: CSSResult = css`
    :host {
      display: block;
      inset: 0;
      position: fixed;
      pointer-events: none;
    }

    :host(.editMode) {
      height: 100%;
      position: static;
      width: 100%;
    }

    #canvas {
      display: block;
      height: 100%;
      width: 100%;
    }
  `;

  static getConfigForm(): LovelaceConfigForm {
    return {
      schema: [
        {
          name: 'forecast',
          required: true,
          selector: { entity: { domain: 'weather' } },
        },
      ],
    };
  }

  static getStubConfig(hass: HomeAssistant): WeatherCardConfig {
    const states = Object.keys(hass.states ?? {});

    const forecast =
      states.find((entityId) => entityId.startsWith('weather.')) ?? '';

    return {
      forecast,
    };
  }

  private renderer: WeatherRenderer | undefined = undefined;

  private resizeObserver: ResizeObserver | undefined = undefined;

  @property({ attribute: false })
  public hass: HomeAssistant | undefined = undefined;

  @property({ type: Object })
  public config: WeatherCardConfig | undefined = undefined;

  @property({ type: Boolean })
  public editMode: boolean = false;

  private initializeCanvas(): void {
    const container = this.shadowRoot?.getElementById('canvas');

    if (!container || this.renderer) {
      return;
    }

    this.renderer = new WeatherRenderer(container as HTMLCanvasElement);

    this.classList.toggle('editMode', this.editMode);
    this.updateCanvas();
  }

  private updateCanvas(): void {
    if (!this.hass || !this.config || !this.renderer) {
      return;
    }

    this.renderer.setCondition(
      this.hass.states?.[this.config.forecast]?.state ?? '',
    );
  }

  private initializeResizeObserver(): void {
    const container = this.shadowRoot?.getElementById('canvas');

    if (!container || this.resizeObserver) {
      return;
    }

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;

        if (this.renderer && width > 0 && height > 0) {
          this.renderer.resize(width, height);
        }
      }
    });

    this.resizeObserver.observe(container);
  }

  firstUpdated(): void {
    this.initializeCanvas();
    this.initializeResizeObserver();
  }

  connectedCallback(): void {
    super.connectedCallback();

    if (!this.hasUpdated) {
      return;
    }

    this.initializeCanvas();
    this.initializeResizeObserver();
  }

  updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);

    if (changedProperties.has('editMode')) {
      this.classList.toggle('editMode', this.editMode);
    }

    if (changedProperties.has('hass') && this.hass) {
      this.updateCanvas();
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();

    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    this.renderer?.destroy();
    this.renderer = undefined;
  }

  render(): TemplateResult {
    return html`<canvas id="canvas"></canvas>`;
  }

  setConfig(config: Partial<WeatherCardConfig>): void {
    this.config = {
      forecast: '',
      ...config,
    };
  }

  getCardSize(): number {
    return 0.5;
  }

  getGridOptions(): LovelaceGridOptions {
    return {
      rows: 0.5,
      columns: 'full',
      min_rows: 0.5,
      max_rows: 0.5,
    };
  }
}

globalThis.customCards ??= [];
globalThis.customCards.push({
  type: 'weather-card',
  name: 'Weather card',
  description: 'Shows the weather.',
  preview: false,
});
