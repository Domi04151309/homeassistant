# Home Assistant Cards

Custom Lovelace cards built with TypeScript, Lit, and Vite.

## Included cards

- **Battery card** (`battery-card`):
  - Shows battery levels and areas for battery sensors.
- **Navigation bar** (`nav-bar-card`):
  - Renders a fixed bottom navigation bar from the user's Home Assistant sidebar panels, plus settings or profile.
- **Network card** (`network-card`):
  - Renders the Home Assistant network and connected devices as an interactive hierarchical graph.
- **Thermostat meter card** (`thermostat-meter-card`):
  - Renders a thermostat card using a custom temperature sensor.
- **Update card** (`update-card`):
  - Lists available Home Assistant updates and installed and latest versions.
- **Weather card** (`weather-card`):
  - Displays the current weather condition selected by a weather entity.

## Included strategies

- **Area strategy** (`area-strategy`):
  - Generates a dashboard view for every Home Assistant area.
  - Groups devices, helpers, and automations into sections and includes an area header with temperature, humidity, and picture.

## Included utilities

- **More-info sort**:
  - Visually sorts tiles alphabetically inside the Home Assistant more-info dialog using CSS `order` (skipped when `?edit` is in the URL).

The repository also includes a small standalone preview in `index.html`. The preview uses mock home assistant data from `src/main.ts`, so it can be developed without a running home assistant instance.

## Development

Install dependencies and start the vite development server:

```sh
npm install
npm run dev
```

Vite will print the local preview URL, usually `http://localhost:5173`.
