/* eslint-disable unicorn/no-break-in-nested-loop */
import { GraphData } from 'force-graph';
import {
  HomeAssistant,
  HomeAssistantDevice,
  HomeAssistantEntity,
  HomeAssistantState,
} from '../utilities/types.js';
import { debouncedDeviceTracker } from './debounced-device-tracker.js';
import { NetworkCardConfig } from './network-card.js';
import {
  ExtendedLinkObject,
  ExtendedNodeObject,
  getFritzSmartIcon,
  getFritzSmartLabel,
  getMacIcon,
  UNKNOWN,
  UNKNOWN_ICON,
} from './utilities.js';

export function getNetworkGraph(
  hass: HomeAssistant,
  config: NetworkCardConfig,
): GraphData {
  const states = hass.states ?? {};
  const devices = Object.values(hass.devices ?? {}) as HomeAssistantDevice[];
  const entities = Object.values(hass.entities ?? {}) as HomeAssistantEntity[];

  const nodes: ExtendedNodeObject[] = [
    {
      id: 'Internet',
      name: 'Internet',
      icon: 'mdi:web',
      group: 'hub',
    },
    {
      id: 'FRITZ!Box',
      name: 'FRITZ!Box',
      icon: 'mdi:router-wireless',
      group: 'hub',
    },
    {
      id: 'FRITZ!Smart',
      name: 'FRITZ!Smart',
      icon: 'mdi:signal-cellular-3',
      group: 'hub',
    },
  ];

  const links = [
    { source: 'FRITZ!Box', target: 'FRITZ!Smart', label: 'internal' },
  ];

  const hasUplink = states[config.internet]?.state === 'on';

  if (hasUplink) {
    links.push({ source: 'Internet', target: 'FRITZ!Box', label: 'WAN' });
  }

  const hasOpenWrt = entities.some((entity) => entity.platform === 'luci');

  if (hasOpenWrt) {
    nodes.push({
      id: 'OpenWrt',
      name: 'OpenWrt',
      icon: 'mdi:router-wireless',
      group: 'hub',
    });
    links.push({ source: 'FRITZ!Box', target: 'OpenWrt', label: 'LAN' });
  }

  const hasHue = entities.some((entity) => entity.platform === 'hue');

  if (hasHue) {
    nodes.push({
      id: 'Philips-Hue',
      name: 'Philips-Hue',
      icon: 'mdi:square-rounded',
      group: 'hub',
    });
    links.push({ source: 'OpenWrt', target: 'Philips-Hue', label: 'LAN' });
  }

  // Fritz, luci, and hue integration
  for (const entity of entities) {
    const entityId = entity.entity_id ?? '';
    const state = states[entityId];

    if (!state || config.ignore.includes(entityId)) {
      continue;
    }

    if (entityId.startsWith('device_tracker.')) {
      if (!['home', 'not_home'].includes(state.state ?? '')) {
        continue;
      }

      switch (entity.platform) {
        case 'fritz': {
          pushFritzNode(state, nodes, links);
          break;
        }
        case 'luci': {
          pushLuciNode(state, nodes, links);
          break;
        }
      }
    }

    // eslint-disable-next-line unicorn/prefer-continue
    if (entityId.startsWith('light.') && entity.platform === 'hue') {
      if (state.attributes?.is_hue_group) {
        continue;
      }

      pushHueNode(state, nodes, links);
    }
  }

  // Fritzbox integration
  const fritzSmartDevices = new Set(
    devices.filter(
      (device) =>
        device.model &&
        device.model !== 'SmartHome Template' &&
        device.identifiers?.some((id) => id[0] === 'fritzbox'),
    ),
  );

  for (const device of fritzSmartDevices) {
    const isActive = entities
      .filter((entity) => entity.device_id === device.id)
      .some((entity) => {
        const state = states[entity.entity_id ?? ''];
        return !['unavailable', 'unknown'].includes(state?.state ?? '');
      });

    pushFritzBoxNode(device, isActive, nodes, links);
  }

  return { nodes, links };
}

function pushFritzNode(
  state: HomeAssistantState,
  nodes: ExtendedNodeObject[],
  links: ExtendedLinkObject[],
): void {
  nodes.push({
    id: state.entity_id ?? '',
    name: state.attributes?.host_name ?? UNKNOWN,
    icon: getMacIcon(state.attributes?.mac ?? ''),
    group: debouncedDeviceTracker.isHome(state) ? 'device' : 'disconnected',
  });

  links.push({
    source: 'FRITZ!Box',
    target: state.entity_id ?? '',
    label: state.attributes?.connection_type ?? UNKNOWN,
  });
}

function pushLuciNode(
  state: HomeAssistantState,
  nodes: ExtendedNodeObject[],
  links: ExtendedLinkObject[],
): void {
  nodes.push({
    id: state.entity_id ?? '',
    name: state.attributes?.host_name ?? UNKNOWN,
    icon: getMacIcon(state.attributes?.mac ?? ''),
    group: debouncedDeviceTracker.isHome(state) ? 'device' : 'disconnected',
  });

  links.push({
    source: 'OpenWrt',
    target: state.entity_id ?? '',
    label: 'WLAN',
  });
}

function pushHueNode(
  state: HomeAssistantState,
  nodes: ExtendedNodeObject[],
  links: ExtendedLinkObject[],
): void {
  nodes.push({
    id: state.entity_id ?? '',
    name: state.attributes?.friendly_name ?? UNKNOWN,
    icon: state.attributes?.icon ?? UNKNOWN_ICON,
    group: ['unavailable', 'unknown'].includes(state.state ?? '')
      ? 'disconnected'
      : 'device',
  });

  links.push({
    source: 'Philips-Hue',
    target: state.entity_id ?? '',
    label: 'Zigbee',
  });
}

function pushFritzBoxNode(
  device: HomeAssistantDevice,
  isActive: boolean,
  nodes: ExtendedNodeObject[],
  links: ExtendedLinkObject[],
): void {
  nodes.push({
    id: device.id ?? '',
    name: device.name_by_user ?? device.name ?? UNKNOWN,
    icon: getFritzSmartIcon(device),
    group: isActive ? 'device' : 'disconnected',
  });
  links.push({
    source: 'FRITZ!Smart',
    target: device.id ?? '',
    label: getFritzSmartLabel(device),
  });
}
