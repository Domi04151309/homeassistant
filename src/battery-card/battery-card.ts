import { LitElement, html, type TemplateResult, CSSResult } from 'lit-element';
import { customElement, property } from 'lit/decorators.js';
import type {
  HomeAssistant,
  LovelaceConfigForm,
  LovelaceGridOptions,
} from '../utilities/types';
import { getBatteryItems } from './utilities';
import { cardSize, gridOptions, styles } from '../common/list-card';

export interface BatteryCardConfig {
  ignore: string[];
}

@customElement('battery-card')
export class BatteryCard extends LitElement {
  static styles: CSSResult = styles;

  static getConfigForm(): LovelaceConfigForm {
    return {
      schema: [
        {
          name: 'ignore',
          required: false,
          selector: {
            entity: {
              domain: 'sensor',
              device_class: 'battery',
              multiple: true,
            },
          },
        },
      ],
    };
  }

  static getStubConfig(): BatteryCardConfig {
    return { ignore: [] };
  }

  @property({ attribute: false }) public hass: HomeAssistant | undefined =
    undefined;
  @property({ type: Object }) public config: BatteryCardConfig | undefined =
    undefined;

  private openMoreInfo(entityId: string): void {
    this.dispatchEvent(
      new CustomEvent('hass-more-info', {
        detail: { entityId },
        bubbles: true,
        composed: true,
      }),
    );
  }

  render(): TemplateResult {
    const items = getBatteryItems(this.hass, this.config);

    const elements = items.map(
      (item) => html`
        <div
          class="item"
          @click=${() => {
            this.openMoreInfo(item.entityId);
          }}
        >
          <div class="icon ${item.severity}">${item.level}&nbsp;%</div>
          <div>
            <div class="primary">${item.name}</div>
            <div class="secondary">${item.area}</div>
          </div>
        </div>
      `,
    );

    return html`
      <ha-card>
        <div class="list">${elements}</div>
      </ha-card>
    `;
  }

  setConfig(config: Partial<BatteryCardConfig>): void {
    this.config = {
      ignore: [],
      ...config,
    };
  }

  getCardSize(): number {
    return cardSize;
  }

  getGridOptions(): LovelaceGridOptions {
    return gridOptions;
  }
}

globalThis.customCards ??= [];
globalThis.customCards.push({
  type: 'battery-card',
  name: 'Battery card',
  description: 'Shows battery levels.',
  preview: true,
});
