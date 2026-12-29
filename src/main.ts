import './components';
import './utilities/ha-card';
import './utilities/ha-icon';
import './utilities/ha-thermostat-card';

import { NavBarCard } from './nav-bar-card/nav-bar-card';
import { NetworkCard } from './network-card/network-card';
import { ThermostatMeterCard } from './thermostat-meter-card/thermostat-meter-card';
import { HaThermostatCard } from './utilities/ha-thermostat-card';
import { BatteryCard } from './battery-card/battery-card';
import { UpdateCard } from './update-card/update-card';
import { WeatherCard } from './weather-card/weather-card';
import {
  BINARY_SENSOR_CONNECTION,
  CLIMATE_THERMOSTAT,
  HOME_ASSISTANT,
  SENSOR_TEMPERATURE,
  WEATHER_WEATHER,
} from './utilities/ha';

globalThis.loadCardHelpers = () =>
  Promise.resolve({
    createCardElement(config) {
      if (config.type === 'thermostat') {
        const card = document.createElement(
          'ha-thermostat-card',
        ) as HaThermostatCard;
        card.config = config;
        return card;
      }

      const fallback = document.createElement('ha-card');
      fallback.textContent = config.type;
      return fallback;
    },
  });

const batteryCard = document.querySelector('battery-card') as BatteryCard;
batteryCard.setConfig({ ignore: [] });
batteryCard.hass = HOME_ASSISTANT;

const navBarCard = document.querySelector('nav-bar-card') as NavBarCard;
navBarCard.setConfig({});
navBarCard.hass = HOME_ASSISTANT;

const networkCard = document.querySelector('network-card') as NetworkCard;
networkCard.setConfig({ internet: BINARY_SENSOR_CONNECTION, ignore: [] });
networkCard.hass = HOME_ASSISTANT;

const thermostatMeterCard = document.querySelector(
  'thermostat-meter-card',
) as ThermostatMeterCard;
thermostatMeterCard.setConfig({
  entity: CLIMATE_THERMOSTAT,
  temperature: SENSOR_TEMPERATURE,
  name: CLIMATE_THERMOSTAT,
});
thermostatMeterCard.hass = HOME_ASSISTANT;

const updateCard = document.querySelector('update-card') as UpdateCard;
updateCard.setConfig({});
updateCard.hass = HOME_ASSISTANT;

const weatherCard = document.querySelector('weather-card') as WeatherCard;
weatherCard.setConfig({ forecast: WEATHER_WEATHER });
weatherCard.hass = HOME_ASSISTANT;
