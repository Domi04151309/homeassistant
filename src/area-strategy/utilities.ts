import { HomeAssistant, HomeAssistantEntity } from '../utilities/types';

export function getCardTitle(
  hass: HomeAssistant,
  entity: HomeAssistantEntity | undefined,
  deviceName: string,
  areaName = '',
): string | undefined {
  const friendlyName =
    hass.states?.[entity?.entity_id ?? '']?.attributes?.friendly_name;
  let title = friendlyName;

  while (title !== undefined) {
    const withoutDeviceName = removePrefix(title, `${deviceName} `);
    const areaPrefix = areaName ? `${areaName} ` : '';
    const withoutAreaName = removePrefix(withoutDeviceName, areaPrefix);

    if (withoutAreaName === title) {
      return title;
    }

    title = withoutAreaName;
  }

  return title;
}

export function removePrefix(title: string, prefix: string): string {
  if (!prefix.endsWith(' ') || !title.startsWith(prefix)) {
    return title;
  }

  const suffix = title.slice(prefix.length).trimStart();
  return suffix || title;
}

export function findSharedPrefix(titles: string[]): string | undefined {
  const requiredMatches = Math.ceil(titles.length * 0.8);
  let sharedPrefix = '';

  for (const title of titles) {
    const candidate = findSupportedPrefix(title, titles, requiredMatches);
    if (candidate.length > sharedPrefix.length) {
      sharedPrefix = candidate;
    }
  }

  return sharedPrefix || undefined;
}

function findSupportedPrefix(
  title: string,
  titles: string[],
  requiredMatches: number,
): string {
  let sharedPrefix = '';

  for (let length = 1; length < title.length; length++) {
    const prefix = title.slice(0, length);
    const matchingTitles = titles.filter((candidate) =>
      candidate.startsWith(prefix),
    );

    if (matchingTitles.length < requiredMatches) {
      break;
    }

    const uniqueMatchingTitles = new Set(matchingTitles);
    if (
      prefix.endsWith(' ') &&
      uniqueMatchingTitles.size > 1 &&
      matchingTitles.some(
        (candidate) => candidate.slice(length).trim().length > 0,
      )
    ) {
      sharedPrefix = prefix;
    }
  }

  return sharedPrefix;
}
