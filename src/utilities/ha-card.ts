import { LitElement, html, css, type TemplateResult } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('ha-card')
export class HaCard extends LitElement {
  static styles = css`
    :host {
      display: block;
      border-radius: 12px;
      background: var(--ha-card-background);
      backdrop-filter: var(--ha-card-backdrop-filter);
    }
  `;

  render(): TemplateResult {
    return html`<slot></slot>`;
  }
}
