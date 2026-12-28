import { LitElement, html, css, type TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { HomeAssistant, LovelaceCardConfig } from './types';

@customElement('ha-thermostat-card')
export class HaThermostatCard extends LitElement {
  static styles = css`
    ha-card {
      padding: 24px;
      text-align: center;
    }

    .title {
      margin-bottom: 16px;
    }

    .primary {
      font-size: 4rem;
    }

    .secondary {
      color: var(--secondary-text-color);
    }
  `;

  @property({ attribute: false })
  public hass: HomeAssistant | undefined = undefined;

  @property({ type: Object })
  public config: LovelaceCardConfig | undefined = undefined;

  render(): TemplateResult {
    const state =
      this.hass?.states?.[
        typeof this.config?.entity === 'string' ? this.config.entity : ''
      ];

    if (!state) {
      return html`<ha-card>Entity not found.</ha-card>`;
    }

    const title = this.config?.name;
    const current = state.attributes?.current_temperature;
    const target = state.attributes?.temperature;
    const isShowCurrent = this.config?.show_current_as_primary === true;

    const primary = isShowCurrent ? current : target;
    const secondary = isShowCurrent ? target : current;

    return html`
      <ha-card>
        <div class="title">${title}</div>
        <div class="secondary">${state.state}</div>
        <div class="primary">${primary}</div>
        <div class="secondary">${secondary}</div>
      </ha-card>
    `;
  }
}
