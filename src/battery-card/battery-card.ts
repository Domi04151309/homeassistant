import { LitElement, html, type TemplateResult, CSSResult } from 'lit-element';
import { customElement, property } from 'lit/decorators.js';
import type {
  HomeAssistant,
  LovelaceConfigForm,
  LovelaceGridOptions,
} from '../utilities/types';
import { getBatteryItems } from './utilities';
import { cardSize, gridOptions, styles } from '../common/list-card';

@customElement('battery-card')
export class BatteryCard extends LitElement {
  static styles: CSSResult = styles;

  static getConfigForm(): LovelaceConfigForm {
    return {
      schema: [],
    };
  }

  @property({ attribute: false }) public hass: HomeAssistant | undefined =
    undefined;
  @property({ type: Object }) public config: object | undefined = undefined;

  render(): TemplateResult {
    const items = getBatteryItems(this.hass);

    const elements = items.map(
      (item) => html`
        <div class="item">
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

  setConfig(config: object): void {
    this.config = config;
  }

  getCardSize(): number {
    return cardSize;
  }

  getGridOptions(): LovelaceGridOptions {
    return gridOptions;
  }
}

globalThis.customCards.push({
  type: 'battery-card',
  name: 'Battery card',
  description: 'Shows battery levels.',
  preview: true,
});
