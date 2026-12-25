import { HomeAssistant, HomeAssistantEntity } from '../utilities/types';

export function getCardTitle(
  hass: HomeAssistant,
  entity: HomeAssistantEntity | undefined,
  deviceName: string,
): string | undefined {
  const friendlyName =
    hass.states?.[entity?.entity_id ?? '']?.attributes?.friendly_name;

  return friendlyName?.startsWith(`${deviceName} `) === true
    ? friendlyName.slice(deviceName.length).trimStart()
    : friendlyName;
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
