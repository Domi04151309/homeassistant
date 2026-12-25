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

    return html`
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
