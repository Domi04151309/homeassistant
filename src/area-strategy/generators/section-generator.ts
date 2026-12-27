import {
  HomeAssistant,
  HomeAssistantDevice,
  HomeAssistantEntity,
  LovelaceSectionConfig,
} from '../../utilities/types';
import { CardGenerator } from './card-generator';
import {
  findSharedPrefix,
  getCardTitle,
  getDomain,
  removePrefix,
} from './utilities';

export class SectionGenerator {
  constructor(
    private readonly states: NonNullable<HomeAssistant['states']>,
    private readonly cardGenerator: CardGenerator,
  ) {}

  generate(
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
      this.cardGenerator.generate(entity, friendlyName, title, sharedPrefix),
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

  generateDevice(
    device: HomeAssistantDevice,
    entities: HomeAssistantEntity[],
    areaName = '',
    excludedDomains: Set<string>,
  ): LovelaceSectionConfig {
    const deviceName = device.name_by_user ?? device.name ?? '?';
    const title =
      removePrefix(deviceName, areaName ? `${areaName} ` : '') || undefined;

    const filteredEntities = entities.filter(
      (entity) => !excludedDomains.has(getDomain(entity.entity_id) ?? ''),
    );

    return this.generate(title, filteredEntities, deviceName, areaName);
  }
}
