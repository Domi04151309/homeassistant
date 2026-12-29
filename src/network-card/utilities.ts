import { HomeAssistantDevice } from '../utilities/types';

export const UNKNOWN = 'unknown';

export const UNKNOWN_ICON = 'mdi:devices';

export interface ExtendedNodeObject {
  id: string;
  name: string;
  icon: string;
  group: 'hub' | 'device' | 'disconnected';
}

export interface ExtendedLinkObject {
  source: string;
  target: string;
  label: string;
}

export interface NetworkGraphData {
  nodes: ExtendedNodeObject[];
  links: ExtendedLinkObject[];
}

export function getMacIcon(mac: string | undefined): string {
  if (!mac) {
    return 'mdi:lan-disconnect';
  }

  const uppercase = mac.toUpperCase();

  if (/^[0-9A-F][26AE]/.test(uppercase)) {
    return 'mdi:domino-mask';
  }

  switch (uppercase.slice(0, 8)) {
    case '2C:CF:67': {
      return 'mdi:server';
    }

    case '04:00:6E':
    case '30:E0:44':
    case '34:39:16':
    case '64:A2:F9':
    case 'E8:D5:2B':
    case 'FC:93:6B': {
      return 'mdi:cellphone';
    }

    case '00:23:26':
    case '74:DF:BF':
    case '8C:55:4A':
    case '8C:73:6E': {
      return 'mdi:laptop';
    }

    case '00:1D:63': {
      return 'mdi:washing-machine';
    }

    case '00:D0:93':
    case '24:62:AB':
    case '40:D6:3C':
    case '44:17:93':
    case '58:E6:C5':
    case '90:70:69': {
      return 'mdi:puzzle-outline';
    }

    case '2C:10:C1': {
      return 'mdi:gamepad-variant';
    }

    case '24:78:23': {
      return 'mdi:television';
    }

    case '80:99:E7': {
      return 'mdi:disc-player';
    }

    case '00:15:BB':
    case '00:40:AD': {
      return 'mdi:solar-power-variant';
    }

    case 'B4:E2:5B': {
      return 'mdi:printer';
    }

    default: {
      return UNKNOWN_ICON;
    }
  }
}

export function getFritzSmartIcon(device: HomeAssistantDevice): string {
  if (device.model?.includes('Thermo')) {
    return 'mdi:thermostat';
  }

  if (device.model?.includes('Control')) {
    return 'mdi:window-closed';
  }

  if (
    device.model?.includes('RolloTron') ||
    device.model?.includes('HAN-FUN')
  ) {
    return 'mdi:blinds-horizontal';
  }

  if (device.model?.includes('Philips')) {
    return 'mdi:lightbulb';
  }

  return UNKNOWN_ICON;
}

export function getFritzSmartLabel(device: HomeAssistantDevice): string {
  return device.model?.includes('Philips') ? 'Zigbee' : 'DECT';
}

export function getThemeColor(element: Element, variableName: string): string {
  const probe = document.createElement('div');
  probe.style.display = 'none';
  probe.style.color = `var(${variableName})`;
  element.append(probe);

  const computed = getComputedStyle(probe).color.trim();
  probe.remove();

  return computed.replace(/^rgba\((.+),\s*[\d.]+\)$/i, 'rgb($1)');
}
