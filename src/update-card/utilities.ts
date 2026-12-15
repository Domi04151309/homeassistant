import { HomeAssistant } from '../utilities/types';

export interface UpdateItem {
  entityId: string;
  icon: string;
  name: string;
  installed: string;
  latest: string;
  severity: '' | 'error';
}

export function getUpdateItems(hass: HomeAssistant | undefined): UpdateItem[] {
  if (!hass?.states) {
    return [];
  }

  const items: UpdateItem[] = [];

  for (const [entityId, state] of Object.entries(hass.states)) {
    if (!entityId.startsWith('update.')) {
      continue;
    }

    const installed = state?.attributes?.installed_version ?? '';
    const latest = state?.attributes?.latest_version ?? '';
    const hasUpdate = installed !== latest;

    items.push({
      entityId,
      icon: hasUpdate ? 'mdi:update' : 'mdi:check',
      name:
        state?.attributes?.title ??
        state?.attributes?.friendly_name ??
        state?.entity_id ??
        '',
      installed,
      latest,
      severity: hasUpdate ? 'error' : '',
    });
  }

  return items.toSorted((a, b) => {
    const isAPending = a.installed !== a.latest;
    const isBPending = b.installed !== b.latest;

    if (isAPending !== isBPending) {
      return isAPending ? -1 : 1;
    }

    return a.name.localeCompare(b.name);
  });
}
