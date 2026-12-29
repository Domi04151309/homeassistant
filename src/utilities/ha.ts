import {
  HomeAssistant,
  HomeAssistantDevice,
  HomeAssistantEntity,
  HomeAssistantState,
} from './types';

export const BINARY_SENSOR_CONNECTION = 'binary_sensor.connection';
export const CLIMATE_THERMOSTAT = 'climate.thermostat';
export const SENSOR_TEMPERATURE = 'sensor.temperature';
export const WEATHER_WEATHER = 'weather.weather';

const DEVICE_TRACKER_DISCONNECTED = 'device_tracker.disconnected';
const DEVICE_TRACKER_FRITZ_BOX = 'device_tracker.fritz_box';
const DEVICE_TRACKER_OPEN_WRT = 'device_tracker.open_wrt';
const LIGHT_HUE = 'light.hue';
const FRITZ_SMART = 'fritz_smart';
const SENSOR_BATTERY = 'sensor.battery';
const UPDATE_UPDATE = 'update.update';
const AREA = 'area';

const generatedStates: Record<string, HomeAssistantState> = {};
const generatedDevices: Record<string, HomeAssistantDevice> = {};
const generatedEntities: Record<string, HomeAssistantEntity> = {};

function isRandom(): boolean {
  return Math.random() > 0.5;
}

for (let index = 1; index <= 10; index++) {
  const fritzBoxId = `${DEVICE_TRACKER_FRITZ_BOX}_${index.toString()}`;
  generatedStates[fritzBoxId] = {
    entity_id: fritzBoxId,
    state: isRandom() ? 'home' : 'not_home',
    attributes: {
      friendly_name: fritzBoxId,
      connection_type: 'LAN',
    },
  };
  generatedEntities[fritzBoxId] = {
    entity_id: fritzBoxId,
    platform: 'fritz',
  };

  const openWrtId = `${DEVICE_TRACKER_OPEN_WRT}_${index.toString()}`;
  generatedStates[openWrtId] = {
    entity_id: openWrtId,
    state: isRandom() ? 'home' : 'not_home',
    attributes: {
      friendly_name: openWrtId,
    },
  };
  generatedEntities[openWrtId] = {
    entity_id: openWrtId,
    platform: 'luci',
  };

  const hueId = `${LIGHT_HUE}_${index.toString()}`;
  generatedStates[hueId] = {
    entity_id: hueId,
    state: isRandom() ? 'on' : 'unavailable',
    attributes: {
      friendly_name: hueId,
      icon: 'mdi:lightbulb',
    },
  };
  generatedEntities[hueId] = {
    entity_id: hueId,
    platform: 'hue',
  };

  const fritzSmartId = `${FRITZ_SMART}_${index.toString()}`;
  generatedStates[fritzSmartId] = {
    state: isRandom() ? 'on' : 'unavailable',
  };
  generatedDevices[fritzSmartId] = {
    id: fritzSmartId,
    model: 'string',
    identifiers: [['fritzbox']],
    name: fritzSmartId,
  };
  generatedEntities[fritzSmartId] = {
    entity_id: fritzSmartId,
    device_id: fritzSmartId,
  };
}

export const HOME_ASSISTANT = {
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
    [BINARY_SENSOR_CONNECTION]: {
      entity_id: BINARY_SENSOR_CONNECTION,
      state: 'on',
    },
    [CLIMATE_THERMOSTAT]: {
      entity_id: CLIMATE_THERMOSTAT,
      state: 'heat',
      attributes: {
        friendly_name: CLIMATE_THERMOSTAT,
        current_temperature: 18,
        temperature: 21,
      },
    },
    [DEVICE_TRACKER_DISCONNECTED]: {
      entity_id: DEVICE_TRACKER_DISCONNECTED,
      state: 'not_home',
      attributes: {
        friendly_name: DEVICE_TRACKER_DISCONNECTED,
        connection_type: DEVICE_TRACKER_DISCONNECTED,
      },
    },
    'sensor.battery': {
      state: '100',
      attributes: { device_class: 'battery' },
    },
    'sensor.battery_warn': {
      state: '20',
      attributes: { device_class: 'battery' },
    },
    'sensor.battery_error': {
      state: '10',
      attributes: { device_class: 'battery' },
    },
    [SENSOR_TEMPERATURE]: {
      entity_id: SENSOR_TEMPERATURE,
      state: '22.5',
      attributes: {
        device_class: 'temperature',
        unit_of_measurement: '°C',
      },
    },
    [UPDATE_UPDATE]: {
      attributes: {
        title: UPDATE_UPDATE,
        installed_version: UPDATE_UPDATE,
        latest_version: UPDATE_UPDATE,
      },
    },
    [WEATHER_WEATHER]: {
      entity_id: WEATHER_WEATHER,
      state: 'snowy-rainy',
    },
    ...generatedStates,
  },
  devices: {
    [SENSOR_BATTERY]: {
      id: SENSOR_BATTERY,
      area_id: AREA,
      name: SENSOR_BATTERY,
    },
    ...generatedDevices,
  },
  entities: {
    [DEVICE_TRACKER_DISCONNECTED]: {
      entity_id: DEVICE_TRACKER_DISCONNECTED,
      platform: 'fritz',
    },
    'sensor.battery': { device_id: SENSOR_BATTERY },
    'sensor.battery_warn': { device_id: SENSOR_BATTERY },
    'sensor.battery_error': { device_id: SENSOR_BATTERY },
    ...generatedEntities,
  },
  areas: {
    [AREA]: { name: AREA },
  },
} as HomeAssistant;
