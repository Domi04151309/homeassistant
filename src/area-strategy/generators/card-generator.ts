import {
  HomeAssistant,
  HomeAssistantEntity,
  LovelaceCardConfig,
} from '../../utilities/types';
import { getDomain, removePrefix } from './utilities';

export class CardGenerator {
  constructor(private readonly states: NonNullable<HomeAssistant['states']>) {}

  generate(
    entity: HomeAssistantEntity,
    friendlyName: string | undefined,
    title: string,
    sharedPrefix?: string,
  ): LovelaceCardConfig {
    const entityId = entity.entity_id ?? '';
    const domain = getDomain(entityId) ?? '';

    const originalName =
      friendlyName === undefined || title === friendlyName ? undefined : title;
    const strippedSharedPrefix = sharedPrefix
      ? removePrefix(title, sharedPrefix)
      : title;
    const prefixRemovedName =
      strippedSharedPrefix === title ? undefined : strippedSharedPrefix;
    const name = prefixRemovedName ?? originalName;
    const displayTitle = name ?? title;

    const state = this.states[entityId]?.state;

    const baseCard: LovelaceCardConfig = {
      type: 'tile',
      entity: entityId,
      ...(name !== undefined && { name }),
      ...(displayTitle.length > 16 && { grid_options: { columns: 12 } }),
    };

    switch (domain) {
      case 'button':
      case 'scene': {
        return {
          ...baseCard,
          vertical: false,
          features_position: 'bottom',
          features: [{ type: 'button' }],
        };
      }

      case 'switch': {
        return {
          ...baseCard,
          vertical: false,
          features_position: 'bottom',
          features: [{ type: 'toggle' }],
        };
      }

      case 'cover': {
        return {
          ...baseCard,
          vertical: false,
          features_position: 'bottom',
          features: [{ type: 'cover-position' }],
        };
      }

      case 'timer': {
        return {
          ...baseCard,
          vertical: false,
          features_position: 'bottom',
          features: [{ type: 'timer-actions' }],
        };
      }

      case 'input_datetime': {
        return {
          ...baseCard,
          vertical: false,
          features_position: 'bottom',
          features: [{ type: 'date-set' }],
        };
      }

      case 'climate': {
        return {
          type: 'thermostat',
          entity: entityId,
          grid_options: {
            rows: 3,
            columns: 12,
          },
          name: '',
        };
      }

      case 'update': {
        const canInstall =
          ((this.states[entityId]?.attributes?.supported_features ?? 0) & 1) !==
          0;

        return canInstall
          ? {
              ...baseCard,
              vertical: false,
              features_position: 'bottom',
              features: [{ type: 'update-actions' }],
            }
          : baseCard;
      }

      case 'light': {
        const isDimmable =
          this.states[entityId]?.attributes?.supported_color_modes?.some(
            (mode) => mode !== 'onoff' && mode !== 'unknown',
          ) ?? false;

        return {
          ...baseCard,
          vertical: false,
          features_position: 'bottom',
          features: [{ type: isDimmable ? 'light-brightness' : 'toggle' }],
        };
      }

      case 'device_tracker': {
        const attributes = this.states[entityId]?.attributes;
        const hasGps =
          typeof attributes?.latitude === 'number' &&
          typeof attributes.longitude === 'number';

        return hasGps
          ? {
              type: 'map',
              entities: [
                {
                  entity: entityId,
                  label_mode: 'icon',
                },
              ],
              cluster: false,
              grid_options: {
                columns: 12,
                rows: 4,
              },
            }
          : baseCard;
      }
    }

    if (state == undefined || state == 'unknown' || state == 'unavailable') {
      return baseCard;
    }

    switch (domain) {
      case 'weather': {
        return {
          ...baseCard,
          vertical: false,
          features_position: 'bottom',
          features: [
            {
              type: 'temperature-forecast',
              forecast_type: 'hourly',
            },
          ],
          grid_options: { columns: 12 },
        };
      }

      case 'sensor': {
        const attributes = this.states[entityId]?.attributes;

        if (attributes?.unit_of_measurement === '%') {
          return {
            ...baseCard,
            vertical: false,
            features_position: 'bottom',
            features: [{ type: 'bar-gauge' }],
          };
        }

        if (attributes?.state_class === 'measurement') {
          return {
            ...baseCard,
            vertical: false,
            features_position: 'bottom',
            features: [{ type: 'trend-graph' }],
          };
        }

        return baseCard;
      }

      default: {
        return baseCard;
      }
    }
  }
}
