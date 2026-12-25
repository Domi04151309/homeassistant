import { LitElement } from 'lit-element';
import { customElement } from 'lit/decorators.js';
import type { HomeAssistant, LovelaceViewConfig } from '../utilities/types';
import { generateView } from './generator';

@customElement('ll-strategy-dashboard-area-strategy')
export class AreaStrategy extends LitElement {
  static registryDependencies = ['areas', 'devices', 'entities'];

  static getCreateSuggestions(): {
    title: string;
    icon: string;
  } {
    return {
      title: 'Area',
      icon: 'mdi:folder-home',
    };
  }

  // eslint-disable-next-line @typescript-eslint/require-await
  static async generate(
    config: unknown,
    hass: HomeAssistant,
  ): Promise<{ views: LovelaceViewConfig[] }> {
    const areas = Object.values(hass.areas ?? {});

    return {
      views: areas.map((area) => generateView(hass, area)),
    };
  }
}

globalThis.customStrategies ??= [];
globalThis.customStrategies.push({
  type: 'area-strategy',
  strategyType: 'dashboard',
  name: 'Area strategy',
  description: 'Generates a dashboard for every area.',
});
