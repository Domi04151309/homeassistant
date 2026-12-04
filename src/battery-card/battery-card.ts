import {
  LitElement,
  html,
  css,
  type TemplateResult,
  CSSResult,
} from 'lit-element';
import { customElement, property } from 'lit/decorators.js';
import type {
  HomeAssistant,
  LovelaceConfigForm,
  LovelaceGridOptions,
} from '../utilities/types';
import { getBatteryItems } from './utilities';

@customElement('battery-card')
export class BatteryCard extends LitElement {
  static styles: CSSResult = css`
    .list {
      display: flex;
      box-sizing: border-box;
      flex-direction: column;
      width: 100%;
      padding: 10px;
      gap: 10px;
    }

    .item {
      display: grid;
      align-items: center;
      grid-template-columns: 36px auto;
      gap: 10px;
    }

    .level {
      justify-self: center;
      font-weight: bold;
    }

    .warn {
      color: var(--orange-color);
    }

    .error {
      color: var(--red-color);
    }

    .primary {
      font-size: var(--ha-font-size-m);
      font-weight: var(--ha-font-weight-medium);
      line-height: var(--ha-line-height-normal);
      letter-spacing: 0.1px;
      color: var(--primary-text-color);
    }

    .secondary {
      font-size: var(--ha-font-size-s);
      font-weight: var(--ha-font-weight-normal);
      line-height: var(--ha-line-height-condensed);
      letter-spacing: 0.4px;
      color: var(--secondary-text-color);
    }
  `;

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
          <div class="level ${item.severity}">${item.level}&nbsp;%</div>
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
    return 12;
  }

  getGridOptions(): LovelaceGridOptions {
    return {
      rows: 'auto',
      columns: 'full',
      min_rows: 12,
      max_rows: 12,
    };
  }
}

globalThis.customCards.push({
  type: 'battery-card',
  name: 'Battery card',
  description: 'Shows battery levels.',
  preview: false,
});
