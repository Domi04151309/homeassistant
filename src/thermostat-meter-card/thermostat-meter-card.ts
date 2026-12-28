import { LitElement, html, type TemplateResult } from 'lit-element';
import { customElement, property } from 'lit/decorators.js';
import type {
  HomeAssistant,
  HomeAssistantElement,
  LovelaceConfigForm,
  LovelaceGridOptions,
} from '../utilities/types';

export interface ThermostatMeterCardConfig {
  entity: string;
  temperature: string;
  [key: string]: unknown;
}

@customElement('thermostat-meter-card')
export class ThermostatMeterCard extends LitElement {
  static getConfigForm(): LovelaceConfigForm {
    return {
      schema: [
        {
          name: 'entity',
          selector: {
            entity: { domain: 'climate' },
          },
        },
        {
          name: 'temperature',
          selector: {
            entity: { domain: 'sensor', device_class: 'temperature' },
          },
        },
        {
          name: 'name',
          selector: {
            text: {},
          },
        },
        {
          name: 'show_current_as_primary',
          selector: {
            boolean: {},
          },
        },
      ],
    };
  }

  static getStubConfig(hass: HomeAssistant): ThermostatMeterCardConfig {
    const states = Object.keys(hass.states ?? {});

    const entity =
      states.find((entityId) => entityId.startsWith('climate.')) ?? '';

    const temperature =
      states.find(
        (entityId) =>
          entityId.startsWith('sensor.') &&
          hass.states?.[entityId]?.attributes?.device_class === 'temperature',
      ) ?? '';

    return {
      entity,
      temperature,
    };
  }

  private cardElement: HomeAssistantElement | undefined = undefined;

  @property({ attribute: false })
  public hass: HomeAssistant | undefined = undefined;

  @property({ type: Object })
  public config: ThermostatMeterCardConfig | undefined = undefined;

  private getPatchedHomeAssistant(): HomeAssistant | undefined {
    if (!this.hass || !this.config) {
      return this.hass;
    }

    const climateState = this.hass.states?.[this.config.entity];
    const temperature = Number(
      this.hass.states?.[this.config.temperature]?.state ?? '',
    );

    if (!climateState || Number.isNaN(temperature)) {
      return this.hass;
    }

    return {
      ...this.hass,
      states: {
        ...this.hass.states,
        [this.config.entity]: {
          ...climateState,
          attributes: {
            ...climateState.attributes,
            current_temperature: temperature,
          },
        },
      },
    };
  }

  render(): TemplateResult {
    if (this.cardElement) {
      this.cardElement.hass = this.getPatchedHomeAssistant();
    }

    return html`${this.cardElement}`;
  }

  setConfig(config: Partial<ThermostatMeterCardConfig>): void {
    const safeConfig = {
      entity: '',
      temperature: '',
      ...config,
    };

    this.config = safeConfig;

    void (async () => {
      const loadCardHelpers = globalThis.loadCardHelpers;

      if (!loadCardHelpers) {
        return;
      }

      const cardHelpers = await loadCardHelpers();

      this.cardElement = cardHelpers.createCardElement({
        ...safeConfig,
        type: 'thermostat',
      });
      this.requestUpdate();
    })();
  }

  public getCardSize(): number {
    return 7;
  }

  public getGridOptions(): LovelaceGridOptions {
    return {
      rows: 6,
      columns: 12,
      min_rows: 5,
      min_columns: 6,
    };
  }
}

globalThis.customCards ??= [];
globalThis.customCards.push({
  type: 'thermostat-meter-card',
  name: 'Thermostat meter card',
  description: 'Thermostat card with a custom temperature sensor.',
  preview: true,
});
