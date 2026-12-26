import { LitElement } from 'lit-element';
import { customElement } from 'lit/decorators.js';
import type {
  HomeAssistant,
  HomeAssistantArea,
  LovelaceViewConfig,
} from '../utilities/types';
import { Generator } from './generator';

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
    const generator = new Generator(hass);

    return {
      views: areas.map((area) =>
        generator.generateView(area as HomeAssistantArea),
      ),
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
