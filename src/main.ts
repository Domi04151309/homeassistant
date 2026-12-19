import './components';
import './utilities/ha-card';
import './utilities/ha-icon';

import { NavBarCard } from './nav-bar-card/nav-bar-card';
import { NetworkCard } from './network-card/network-card';
import { HomeAssistant } from './utilities/types';
import { BatteryCard } from './battery-card/battery-card';
import { UpdateCard } from './update-card/update-card';
import { WeatherCard } from './weather-card/weather-card';

const BINARY_SENSOR_CONNECTION = 'binary_sensor.connection';
const DEVICE_TRACKER_DISCONNECTED = 'device_tracker.disconnected';
const DEVICE_TRACKER_FRITZ_BOX = 'device_tracker.fritz_box';
const DEVICE_TRACKER_OPEN_WRT = 'device_tracker.open_wrt';
const LIGHT_HUE = 'light.hue';
const FRITZ_SMART = 'fritz_smart';
const SENSOR_BATTERY = 'sensor.battery';
const UPDATE_UPDATE = 'update.update';
const WEATHER_WEATHER = 'weather.weather';
const AREA = 'area';

const HOME_ASSISTANT = {
  connection: {
    subscribeMessage(
      callback: (message: { value?: { panelOrder?: string[] } }) => void,
    ): Promise<() => void> {
      callback({ value: { panelOrder: ['panel', 'panel', 'panel', 'panel'] } });
      return Promise.resolve(() => {});
    },
    subscribeEvents(): void {},
  },
  user: { is_admin: false },
  panels: { panel: {} },
  states: {
    'binary_sensor.connection': {
      entity_id: BINARY_SENSOR_CONNECTION,
      state: 'on',
    },
    'device_tracker.disconnected': {
      entity_id: DEVICE_TRACKER_DISCONNECTED,
      state: 'not_home',
      attributes: {
        host_name: DEVICE_TRACKER_DISCONNECTED,
        connection_type: DEVICE_TRACKER_DISCONNECTED,
      },
    },
    'device_tracker.fritz_box': {
      entity_id: DEVICE_TRACKER_FRITZ_BOX,
      state: 'home',
      attributes: {
        host_name: DEVICE_TRACKER_FRITZ_BOX,
        connection_type: DEVICE_TRACKER_FRITZ_BOX,
      },
    },
    'device_tracker.open_wrt': {
      entity_id: DEVICE_TRACKER_OPEN_WRT,
      state: 'home',
      attributes: {
        host_name: DEVICE_TRACKER_OPEN_WRT,
      },
    },
    'light.hue': {
      entity_id: LIGHT_HUE,
      state: 'string',
      attributes: {
        friendly_name: LIGHT_HUE,
        icon: 'mdi:lightbulb',
      },
    },
    fritz_smart: {
      state: 'string',
    },
    'sensor.battery': {
      state: '100',
      attributes: {
        device_class: 'battery',
      },
    },
    'sensor.battery_warn': {
      state: '20',
      attributes: {
        device_class: 'battery',
      },
    },
    'sensor.battery_error': {
      state: '10',
      attributes: {
        device_class: 'battery',
      },
    },
    'update.update': {
      attributes: {
        title: UPDATE_UPDATE,
        installed_version: UPDATE_UPDATE,
        latest_version: UPDATE_UPDATE,
      },
    },
    'weather.weather': {
      entity_id: WEATHER_WEATHER,
      state: 'snowy-rainy',
    },
  },
  devices: {
    fritz_smart: {
      id: FRITZ_SMART,
      model: 'string',
      identifiers: [['fritzbox']],
      name: FRITZ_SMART,
    },
    'sensor.battery': {
      id: SENSOR_BATTERY,
      area_id: AREA,
      name: SENSOR_BATTERY,
    },
  },
  entities: {
    'device_tracker.disconnected': {
      entity_id: DEVICE_TRACKER_DISCONNECTED,
      platform: 'fritz',
    },
    'device_tracker.fritz_box': {
      entity_id: DEVICE_TRACKER_FRITZ_BOX,
      platform: 'fritz',
    },
    'device_tracker.open_wrt': {
      entity_id: DEVICE_TRACKER_OPEN_WRT,
      platform: 'luci',
    },
    'light.hue': {
      entity_id: LIGHT_HUE,
      platform: 'hue',
    },
    fritz_smart: {
      entity_id: FRITZ_SMART,
      device_id: FRITZ_SMART,
    },
    'sensor.battery': {
      device_id: SENSOR_BATTERY,
    },
    'sensor.battery_warn': {
      device_id: SENSOR_BATTERY,
    },
    'sensor.battery_error': {
      device_id: SENSOR_BATTERY,
    },
  },
  areas: {
    area: {
      name: AREA,
    },
  },
} as HomeAssistant;

const batteryCard = document.querySelector('battery-card') as BatteryCard;
batteryCard.setConfig({ ignore: [] });
batteryCard.hass = HOME_ASSISTANT;

const navBarCard = document.querySelector('nav-bar-card') as NavBarCard;
navBarCard.setConfig({});
navBarCard.hass = HOME_ASSISTANT;

const networkCard = document.querySelector('network-card') as NetworkCard;
networkCard.setConfig({ internet: BINARY_SENSOR_CONNECTION, ignore: [] });
networkCard.hass = HOME_ASSISTANT;

const updateCard = document.querySelector('update-card') as UpdateCard;
updateCard.setConfig({});
updateCard.hass = HOME_ASSISTANT;

const weatherCard = document.querySelector('weather-card') as WeatherCard;
weatherCard.setConfig({ forecast: WEATHER_WEATHER });
weatherCard.hass = HOME_ASSISTANT;
