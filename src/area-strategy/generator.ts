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

export function generateView(
  hass: HomeAssistant,
  area: HomeAssistantArea | undefined,
): LovelaceViewConfig {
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

  const sections = Object.values(hass.devices ?? {})
    .filter((device) => device?.area_id === area?.area_id)
    .toSorted((a, b) =>
      (a?.name_by_user ?? a?.name ?? '').localeCompare(
        b?.name_by_user ?? b?.name ?? '',
      ),
    )
    .map((device) => generateSection(hass, device, area?.name ?? ''))
    .filter((section) => section.cards?.length !== 0);

  return {
    title: area?.name ?? '',
    path: area?.area_id,
    subview: false,
    type: 'sections',
    sections: [header, ...sections],
  };
}

export function generateSection(
  hass: HomeAssistant,
  device: HomeAssistantDevice | undefined,
  areaName = '',
): LovelaceSectionConfig {
  const entities = Object.values(hass.entities ?? {});
  const deviceName = device?.name_by_user ?? device?.name ?? '?';

  const deviceEntities = entities
    .filter((entity) => entity?.device_id === device?.id)
    .toSorted((a, b) => {
      return (
        hass.states?.[
          a?.entity_id ?? ''
        ]?.attributes?.friendly_name?.localeCompare(
          hass.states[b?.entity_id ?? '']?.attributes?.friendly_name ?? '',
        ) ?? 0
      );
    });

  const sharedPrefix = findSharedPrefix(
    deviceEntities.map(
      (entity) => getCardTitle(hass, entity, deviceName, areaName) ?? '',
    ),
  );

  const cards = deviceEntities.map((entity) =>
    generateCard(hass, entity, deviceName, sharedPrefix, areaName),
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

export function generateCard(
  hass: HomeAssistant,
  entity: HomeAssistantEntity | undefined,
  deviceName: string,
  sharedPrefix?: string,
  areaName = '',
): LovelaceCardConfig {
  const entityId = entity?.entity_id ?? '';
  const friendlyName = hass.states?.[entityId]?.attributes?.friendly_name;
  const title = getCardTitle(hass, entity, deviceName, areaName) ?? '';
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
