import './area-header-card';

import { LitElement } from 'lit-element';
import { customElement } from 'lit/decorators.js';
import type {
  HomeAssistant,
  HomeAssistantArea,
  LovelaceViewConfig,
} from '../utilities/types';
import { ViewGenerator } from './generators/view-generator';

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
    const areas = Object.values(hass.areas ?? {}) as HomeAssistantArea[];
    const generator = new ViewGenerator(hass);

    const overviewView: LovelaceViewConfig = {
      type: 'sections',
      path: '0',
      sections: [
        {
          type: 'grid',
          cards: areas.map((area) => ({
            type: 'area',
            area: area.area_id,
            display_type: 'picture',
            features_position: 'bottom',
            vertical: false,
            alert_classes: [],
            sensor_classes: [],
            tap_action: {
              action: 'navigate',
              navigation_path: area.area_id,
            },
          })),
        },
      ],
    };

    const areaViews = areas.map((area) => generator.generateView(area));

    return {
      views: [overviewView, ...areaViews],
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
