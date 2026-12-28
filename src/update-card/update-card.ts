import { LitElement, html, type TemplateResult, CSSResult } from 'lit-element';
import { customElement, property } from 'lit/decorators.js';
import type {
  HomeAssistant,
  LovelaceConfigForm,
  LovelaceGridOptions,
} from '../utilities/types';
import { getUpdateItems } from './utilities';
import { cardSize, gridOptions, styles } from '../common/list-card';

@customElement('update-card')
export class UpdateCard extends LitElement {
  static styles: CSSResult = styles;

  static getConfigForm(): LovelaceConfigForm {
    return {
      schema: [],
    };
  }

  @property({ attribute: false })
  public hass: HomeAssistant | undefined = undefined;

  @property({ type: Object })
  public config: object | undefined = undefined;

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
    const items = getUpdateItems(this.hass);

    const elements = items.map((item) => {
      const hasUpdate = item.installed !== item.latest;
      const secondary = hasUpdate
        ? `${item.installed} → ${item.latest}`
        : item.latest;

      return html`
        <div
          class="item"
          @click=${() => {
            this.openMoreInfo(item.entityId);
          }}
        >
          <div class="icon ${item.severity}">
            <ha-icon .icon=${item.icon}></ha-icon>
          </div>
          <div>
            <div class="primary">${item.name}</div>
            <div class="secondary">${secondary}</div>
          </div>
        </div>
      `;
    });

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

globalThis.customCards ??= [];
globalThis.customCards.push({
  type: 'update-card',
  name: 'Update card',
  description: 'Shows updates.',
  preview: true,
});
