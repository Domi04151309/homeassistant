import { HomeAssistant } from '../utilities/types';
import { BatteryCardConfig } from './battery-card';

export const NONE = 'None';

export type BatterySeverity = '' | 'warn' | 'error';

export interface BatteryItem {
  entityId: string;
  level: number;
  name: string;
  area: string;
  severity: BatterySeverity;
}

export function getBatteryItems(
  hass: HomeAssistant | undefined,
  config: BatteryCardConfig | undefined,
): BatteryItem[] {
  if (!hass?.states) {
    return [];
  }

  const items: BatteryItem[] = [];

  for (const [entityId, state] of Object.entries(hass.states)) {
    if (
      !entityId.startsWith('sensor.') ||
      state?.attributes?.device_class !== 'battery' ||
      config?.ignore.includes(entityId)
    ) {
      continue;
    }

    const level = Number(state.state);

    if (Number.isNaN(level) || !Number.isSafeInteger(level)) {
      continue;
    }

    const deviceId = hass.entities?.[entityId]?.device_id;

    if (!deviceId) {
      continue;
    }

    const device = hass.devices?.[deviceId];
    const name = device?.name_by_user ?? device?.name ?? entityId;
    const areaId = device?.area_id;
    const area = areaId ? (hass.areas?.[areaId]?.name ?? NONE) : NONE;

    let severity: BatterySeverity = '';

    if (level <= 10) {
      severity = 'error';
    } else if (level <= 20) {
      severity = 'warn';
    }

    items.push({
      entityId,
      level,
      name,
      area,
      severity,
    });
  }

  return items.toSorted(
    (a, b) => a.level - b.level || a.name.localeCompare(b.name),
  );
}
