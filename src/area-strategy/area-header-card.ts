import {
  LitElement,
  html,
  css,
  type TemplateResult,
  type CSSResult,
} from 'lit-element';
import { customElement, property } from 'lit/decorators.js';
import type { HomeAssistant, LovelaceGridOptions } from '../utilities/types';

export interface AreaHeaderCardConfig {
  area: string;
}

@customElement('area-header-card')
export class AreaHeaderCard extends LitElement {
  static styles: CSSResult = css`
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 10vh 0;
      margin-bottom: 24px;
    }

    .background {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: calc(
        25vh + var(--header-height) + var(--safe-area-inset-top, 0px) + 2 * 24px
      );
      z-index: 0;
      pointer-events: none;
      background-image: var(--area-picture, none);
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
    }

    .background::after {
      content: '';
      position: absolute;
      inset: -1px;
      background: linear-gradient(
        0deg,
        var(--primary-background-color),
        color-mix(in srgb, var(--primary-background-color) 40%, transparent)
      );
    }

    .temperature,
    .humidity {
      position: relative;
      z-index: 1;
    }

    .temperature {
      font-size: 3rem;
      font-weight: bold;
    }

    .humidity {
      font-size: 1.25rem;
      color: var(--secondary-text-color);
    }
  `;

  @property({ attribute: false }) public hass: HomeAssistant | undefined =
    undefined;
  @property({ type: Object }) public config: AreaHeaderCardConfig | undefined =
    undefined;

  render(): TemplateResult {
    const area = this.config?.area
      ? this.hass?.areas?.[this.config.area]
      : undefined;

    const temperatureEntityId = area?.temperature_entity_id;
    const humidityEntityId = area?.humidity_entity_id;

    const temperatureState = temperatureEntityId
      ? this.hass?.states?.[temperatureEntityId]?.state
      : undefined;
    const humidityState = humidityEntityId
      ? this.hass?.states?.[humidityEntityId]?.state
      : undefined;

    const temperatureDisplay = temperatureState
      ? `${temperatureState} °C`
      : '-- °C';
    const humidityDisplay = humidityState ? `${humidityState} %` : '-- %';

    const picture = area?.picture?.replace(/\/512x512$/, '/original');

    return html`
      <div
        class="background"
        style=${picture ? `--area-picture: url('${picture}')` : ''}
      ></div>
      <div class="temperature">${temperatureDisplay}</div>
      <div class="humidity">${humidityDisplay}</div>
    `;
  }

  setConfig(config: Partial<AreaHeaderCardConfig>): void {
    this.config = {
      area: '',
      ...config,
    };
  }

  getCardSize(): number {
    return 2;
  }

  getGridOptions(): LovelaceGridOptions {
    return {
      columns: 'full',
      rows: 'auto',
    };
  }
}
