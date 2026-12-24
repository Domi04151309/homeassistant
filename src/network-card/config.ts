import { GraphData } from 'force-graph';
import { ExtendedLinkObject, ExtendedNodeObject } from './utilities';

export const CONFIG: Record<
  string,
  GraphData<ExtendedNodeObject, ExtendedLinkObject>
> = {
  home: {
    nodes: [
      {
        id: 'OpenWrt',
        name: 'OpenWrt',
        icon: 'mdi:router-wireless',
        group: 'hub',
      },
      {
        id: 'Philips-Hue',
        name: 'Philips-Hue',
        icon: 'mdi:square-rounded',
        group: 'hub',
      },
    ],
    links: [
      { source: 'FRITZ!Box', target: 'OpenWrt', label: 'LAN' },
      { source: 'OpenWrt', target: 'Philips-Hue', label: 'LAN' },
    ],
  },
  parents: {
    nodes: [
      {
        id: 'Hobbyraum-Oben',
        name: 'Hobbyraum-Oben',
        icon: 'mdi:router-wireless',
        group: 'hub',
      },
      {
        id: 'Wohnzimmer',
        name: 'Wohnzimmer',
        icon: 'mdi:router-wireless',
        group: 'hub',
      },
      {
        id: 'Keller',
        name: 'Keller',
        icon: 'mdi:router-wireless',
        group: 'hub',
      },
    ],
    links: [
      { source: 'FRITZ!Box', target: 'Hobbyraum-Oben', label: 'WLAN' },
      { source: 'Hobbyraum-Oben', target: 'Wohnzimmer', label: 'WLAN' },
      { source: 'FRITZ!Box', target: 'Keller', label: 'LAN' },
    ],
  },
};
