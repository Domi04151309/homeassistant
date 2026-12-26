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
  private readonly devicesByArea = new Map<
    string | undefined,
    (HomeAssistantDevice | undefined)[]
  >();

  private readonly entitiesByDevice = new Map<
    string | undefined,
    (HomeAssistantEntity | undefined)[]
  >();

  private readonly states: NonNullable<HomeAssistant['states']>;

  constructor(hass: HomeAssistant) {
    this.states = hass.states ?? {};

    const devices = hass.devices ?? {};
    for (const device of Object.values(devices)) {
      const areaId = device?.area_id;
      const areaDevices = this.devicesByArea.get(areaId) ?? [];

      areaDevices.push(device);
      this.devicesByArea.set(areaId, areaDevices);
    }

    const entities = hass.entities ?? {};
    for (const entity of Object.values(entities)) {
      const deviceId = entity?.device_id;
      const deviceEntities = this.entitiesByDevice.get(deviceId) ?? [];

      deviceEntities.push(entity);
      this.entitiesByDevice.set(deviceId, deviceEntities);
    }
  }

  private generateCard(
    entity: HomeAssistantEntity | undefined,
    friendlyName: string | undefined,
    title: string,
    sharedPrefix?: string,
  ): LovelaceCardConfig {
    const entityId = entity?.entity_id ?? '';
    const originalName =
      friendlyName === undefined || title === friendlyName ? undefined : title;
    const strippedSharedPrefix = sharedPrefix
      ? removePrefix(title, sharedPrefix)
      : title;
    const prefixRemovedName =
      strippedSharedPrefix === title ? undefined : strippedSharedPrefix;
    const name = prefixRemovedName ?? originalName;
    const displayTitle = name ?? title;

    return {
      type: 'tile',
      entity: entityId,
      ...(name !== undefined && { name }),
      ...(displayTitle.length > 16 && { grid_options: { columns: 12 } }),
    };
  }

  private generateSection(
    device: HomeAssistantDevice | undefined,
    areaName = '',
  ): LovelaceSectionConfig {
    const deviceName = device?.name_by_user ?? device?.name ?? '?';

    const deviceEntities = (this.entitiesByDevice.get(device?.id) ?? [])
      .map((entity) => {
        const friendlyName =
          this.states[entity?.entity_id ?? '']?.attributes?.friendly_name;
        return {
          entity,
          friendlyName,
          title: getCardTitle(friendlyName, deviceName, areaName),
        };
      })
      .toSorted((a, b) =>
        (a.friendlyName ?? '').localeCompare(b.friendlyName ?? ''),
      );

    const sharedPrefix = findSharedPrefix(
      deviceEntities.map(({ title = '' }) => title),
    );

    const cards = deviceEntities.map(({ entity, friendlyName, title = '' }) =>
      this.generateCard(entity, friendlyName, title, sharedPrefix),
    );

    let columnsInRow = 0;
    for (let index = 0; index < cards.length; index++) {
      const card = cards[index];
      if (card.grid_options?.columns === 12) {
        if (columnsInRow === 1) {
          const previousCard = cards[index - 1];
          previousCard.grid_options = {
            ...previousCard.grid_options,
            columns: 12,
          };
        }
        columnsInRow = 0;
      } else {
        columnsInRow = (columnsInRow + 1) % 2;
      }
    }

    if (cards.length % 2 === 1) {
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
      title:
        removePrefix(deviceName, areaName ? `${areaName} ` : '') || undefined,
      cards,
    };
  }

  generateView(area: HomeAssistantArea | undefined): LovelaceViewConfig {
    const header: LovelaceCardConfig = {
      type: 'grid',
      column_span: 4,
      cards: [
        {
          type: 'custom:area-header-card',
          area: area?.area_id,
        },
      ],
    };

    const sections = (this.devicesByArea.get(area?.area_id) ?? [])
      .toSorted((a, b) =>
        (a?.name_by_user ?? a?.name ?? '').localeCompare(
          b?.name_by_user ?? b?.name ?? '',
        ),
      )
      .map((device) => this.generateSection(device, area?.name ?? ''))
      .filter((section) => section.cards?.length !== 0);

    return {
      title: area?.name ?? '',
      path: area?.area_id,
      subview: false,
      type: 'sections',
      sections: [header, ...sections],
    };
  }
}
