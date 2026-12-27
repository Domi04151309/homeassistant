import {
  HomeAssistant,
  HomeAssistantArea,
  HomeAssistantDevice,
  HomeAssistantEntity,
  LovelaceCardConfig,
  LovelaceSectionConfig,
  LovelaceViewConfig,
} from '../../utilities/types';
import { CardGenerator } from './card-generator';
import { SectionGenerator } from './section-generator';
import { getDomain } from './utilities';

export class ViewGenerator {
  private readonly devicesByArea = new Map<string, HomeAssistantDevice[]>();

  private readonly entitiesByDevice = new Map<string, HomeAssistantEntity[]>();

  private readonly helpersByArea = new Map<string, HomeAssistantEntity[]>();

  private readonly automationsByArea = new Map<string, HomeAssistantEntity[]>();

  private readonly states: NonNullable<HomeAssistant['states']>;

  private readonly sectionGenerator: SectionGenerator;

  constructor(hass: HomeAssistant) {
    this.states = hass.states ?? {};
    const cardGenerator = new CardGenerator(this.states);
    this.sectionGenerator = new SectionGenerator(this.states, cardGenerator);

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
      const areaId = entity?.area_id ?? '';

      if (getDomain(entityId) === 'automation') {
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
      ...devices.flatMap(
        (device) => this.entitiesByDevice.get(device.id ?? '') ?? [],
      ),
      ...helpers,
    ];

    const featuredSections = featuredDomains
      .map(({ domain, title }) => {
        const entities = allEntities.filter(
          (entity) => getDomain(entity.entity_id) === domain,
        );
        return entities.length > 0
          ? this.sectionGenerator.generate(title, entities, '', areaName)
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
        this.sectionGenerator.generateDevice(
          device,
          this.entitiesByDevice.get(device.id ?? '') ?? [],
          areaName,
          excludedDomains,
        ),
      )
      .filter((section) => section.cards?.length !== 0);

    const remainingHelpers = helpers.filter(
      (entity) => !excludedDomains.has(getDomain(entity.entity_id) ?? ''),
    );
    const helperSections =
      remainingHelpers.length > 0
        ? [
            this.sectionGenerator.generate(
              'Others',
              remainingHelpers,
              '',
              areaName,
            ),
          ]
        : [];

    const automations = this.automationsByArea.get(areaId) ?? [];
    const automationSections =
      automations.length > 0
        ? [
            this.sectionGenerator.generate(
              'Automations',
              automations,
              '',
              areaName,
            ),
          ]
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
