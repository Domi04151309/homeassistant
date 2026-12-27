import './area-header-card';

import {
  HomeAssistant,
  HomeAssistantArea,
  HomeAssistantDevice,
  HomeAssistantEntity,
  LovelaceCardConfig,
  LovelaceSectionConfig,
  LovelaceViewConfig,
} from '../utilities/types';
import { findSharedPrefix, getCardTitle, removePrefix } from './utilities';

export class Generator {
  private readonly devicesByArea = new Map<string, HomeAssistantDevice[]>();

  private readonly entitiesByDevice = new Map<string, HomeAssistantEntity[]>();

  private readonly helpersByArea = new Map<string, HomeAssistantEntity[]>();

  private readonly automationsByArea = new Map<string, HomeAssistantEntity[]>();

  private readonly states: NonNullable<HomeAssistant['states']>;

  constructor(hass: HomeAssistant) {
    this.states = hass.states ?? {};

    const devices = hass.devices ?? {};
    for (const device of Object.values(devices)) {
      const areaId = device?.area_id ?? '';
      const areaDevices = this.devicesByArea.get(areaId) ?? [];

      areaDevices.push(device as HomeAssistantDevice);
      this.devicesByArea.set(areaId, areaDevices);
    }

    const entities = hass.entities ?? {};
    for (const entity of Object.values(entities)) {
      const deviceId = entity?.device_id;

      if (deviceId) {
        const deviceEntities = this.entitiesByDevice.get(deviceId) ?? [];

        deviceEntities.push(entity);
        this.entitiesByDevice.set(deviceId, deviceEntities);
        continue;
      }

      const entityId = entity?.entity_id ?? '';
      const domain = entityId.split('.', 1).at(0) ?? '';
      const areaId = entity?.area_id ?? '';

      if (domain === 'automation') {
        const areaAutomations = this.automationsByArea.get(areaId) ?? [];

        areaAutomations.push(entity as HomeAssistantEntity);
        this.automationsByArea.set(areaId, areaAutomations);
      } else {
        const areaHelpers = this.helpersByArea.get(areaId) ?? [];

        areaHelpers.push(entity as HomeAssistantEntity);
        this.helpersByArea.set(areaId, areaHelpers);
      }
    }
  }

  private generateCard(
    entity: HomeAssistantEntity,
    friendlyName: string | undefined,
    title: string,
    sharedPrefix?: string,
  ): LovelaceCardConfig {
    const entityId = entity.entity_id ?? '';
    const domain = entityId.split('.', 1).at(0) ?? '';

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
      case 'button': {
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

  private generateSection(
    title: string | undefined,
    entities: HomeAssistantEntity[],
    deviceName: string,
    areaName = '',
  ): LovelaceSectionConfig {
    const mappedEntities = entities
      .map((entity) => {
        const attributes = this.states[entity.entity_id ?? '']?.attributes;
        const friendlyName = attributes?.friendly_name;

        return {
          entity,
          friendlyName,
          isGroup: Array.isArray(attributes?.entity_id),
          title: getCardTitle(friendlyName, deviceName, areaName),
        };
      })
      .toSorted((a, b) => {
        if (a.isGroup !== b.isGroup) return a.isGroup ? -1 : 1;
        return (a.friendlyName ?? '').localeCompare(b.friendlyName ?? '');
      });

    const sharedPrefix = findSharedPrefix(
      mappedEntities.map(({ title = '' }) => title),
    );

    const cards = mappedEntities.map(({ entity, friendlyName, title = '' }) =>
      this.generateCard(entity, friendlyName, title, sharedPrefix),
    );

    let columnsInRow = 0;
    for (let index = 0; index < cards.length; index++) {
      const card = cards[index];
      const isFullWidth = card.grid_options?.columns === 12;

      if (isFullWidth) {
        if (columnsInRow === 1) {
          const previousCard = cards[index - 1];
          previousCard.grid_options = {
            ...previousCard.grid_options,
            columns: 12,
          };
        }
        columnsInRow = 0;
      } else if (columnsInRow === 1) {
        const previousCard = cards[index - 1];
        const hasFeaturesPrevious = Boolean(previousCard.features?.length);
        const hasFeaturesCurrent = Boolean(card.features?.length);

        if (hasFeaturesPrevious !== hasFeaturesCurrent) {
          previousCard.grid_options = {
            ...previousCard.grid_options,
            columns: 12,
          };
          card.grid_options = {
            ...card.grid_options,
            columns: 12,
          };
        }

        columnsInRow = 0;
      } else {
        columnsInRow = 1;
      }
    }

    if (columnsInRow === 1) {
      const lastCard = cards.at(-1);

      if (lastCard) {
        lastCard.grid_options = {
          ...lastCard.grid_options,
          columns: 12,
        };
      }
    }

    return {
      type: 'grid',
      title,
      cards,
    };
  }

  private generateDeviceSection(
    device: HomeAssistantDevice,
    areaName = '',
    excludedDomains: Set<string>,
  ): LovelaceSectionConfig {
    const deviceName = device.name_by_user ?? device.name ?? '?';
    const title =
      removePrefix(deviceName, areaName ? `${areaName} ` : '') || undefined;

    const entities = (this.entitiesByDevice.get(device.id ?? '') ?? []).filter(
      (entity) =>
        !excludedDomains.has(entity.entity_id?.split('.', 1)[0] ?? ''),
    );

    return this.generateSection(title, entities, deviceName, areaName);
  }

  generateView(area: HomeAssistantArea): LovelaceViewConfig {
    const areaId = area.area_id ?? '';
    const areaName = area.name ?? '';

    const featuredDomains = [
      { domain: 'light', title: 'Lights' },
      { domain: 'cover', title: 'Covers' },
    ];
    const excludedDomains = new Set(featuredDomains.map((f) => f.domain));

    const devices = (this.devicesByArea.get(areaId) ?? []).toSorted((a, b) =>
      (a.name_by_user ?? a.name ?? '').localeCompare(
        b.name_by_user ?? b.name ?? '',
      ),
    );
    const helpers = this.helpersByArea.get(areaId) ?? [];

    const allEntities = [
      ...devices.flatMap((d) => this.entitiesByDevice.get(d.id ?? '') ?? []),
      ...helpers,
    ];

    const featuredSections = featuredDomains
      .map(({ domain, title }) => {
        const entities = allEntities.filter(
          (entity) => entity.entity_id?.split('.', 1)[0] === domain,
        );
        return entities.length > 0
          ? this.generateSection(title, entities, '', areaName)
          : undefined;
      })
      .filter(
        (section): section is LovelaceSectionConfig => section !== undefined,
      );

    const header: LovelaceCardConfig = {
      type: 'grid',
      column_span: 4,
      cards: [
        {
          type: 'custom:area-header-card',
          area: areaId,
        },
      ],
    };

    const deviceSections = devices
      .map((device) =>
        this.generateDeviceSection(device, areaName, excludedDomains),
      )
      .filter((section) => section.cards?.length !== 0);

    const remainingHelpers = helpers.filter(
      (entity) =>
        !excludedDomains.has(entity.entity_id?.split('.', 1)[0] ?? ''),
    );
    const helperSections =
      remainingHelpers.length > 0
        ? [this.generateSection('Others', remainingHelpers, '', areaName)]
        : [];

    const automations = this.automationsByArea.get(areaId) ?? [];
    const automationSections =
      automations.length > 0
        ? [this.generateSection('Automations', automations, '', areaName)]
        : [];

    return {
      title: areaName,
      path: areaId,
      subview: true,
      type: 'sections',
      sections: [
        header,
        ...featuredSections,
        ...deviceSections,
        ...helperSections,
        ...automationSections,
      ],
    };
  }
}
