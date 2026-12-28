declare global {
  var customCards:
    | {
        type: string;
        name: string;
        description: string;
        preview: boolean;
      }[]
    | undefined;
  var customStrategies:
    | {
        type: string;
        strategyType: string;
        name: string;
        description: string;
      }[]
    | undefined;
  var loadCardHelpers:
    | (() => Promise<{
        createCardElement: (config: {
          type: string;
          entity: string;
        }) => HomeAssistantElement;
      }>)
    | undefined;
}

export interface HomeAssistant {
  connection?: {
    subscribeMessage: (
      callback: (message: { value?: { panelOrder?: string[] } }) => void,
      options: { type: string; key: string },
    ) => Promise<() => void>;
    subscribeEvents: (
      callback: (event: { data?: { new_state?: HomeAssistantState } }) => void,
      eventType: string,
    ) => void;
  };
  user?: { is_admin?: boolean };
  panels?: Record<
    string,
    { url_path?: string; icon?: string; title?: string } | undefined
  >;
  states?: Record<string, HomeAssistantState | undefined>;
  devices?: Record<string, HomeAssistantDevice | undefined>;
  entities?: Record<string, HomeAssistantEntity | undefined>;
  areas?: Record<string, HomeAssistantArea | undefined>;
}

export interface HomeAssistantElement extends HTMLElement {
  hass?: HomeAssistant;
}

export interface LovelaceConfigForm {
  schema: unknown[];
}

export interface LovelaceGridOptions {
  columns?: number | 'full';
  rows?: number | 'auto';
  max_columns?: number;
  min_columns?: number;
  min_rows?: number;
  max_rows?: number;
}

export interface HomeAssistantState {
  entity_id?: string;
  state?: string;
  attributes?: {
    title?: string;
    friendly_name?: string;
    mac?: string;
    host_name?: string;
    connection_type?: string;
    icon?: string;
    installed_version?: string;
    latest_version?: string;
    supported_color_modes?: string[];
    supported_features?: number;
    [key: string]: unknown;
  };
}

export interface HomeAssistantDevice {
  id?: string;
  model?: string;
  identifiers?: string[][];
  name?: string;
  name_by_user?: string;
  area_id?: string;
}

export interface HomeAssistantEntity {
  area_id?: string;
  device_id?: string;
  entity_id?: string;
  platform?: string;
}

export interface HomeAssistantArea {
  area_id?: string;
  name?: string;
  temperature_entity_id?: string;
  humidity_entity_id?: string;
  picture?: string;
}

export interface LovelaceViewConfig {
  title?: string;
  path?: string;
  subview?: boolean;
  type?: 'sections';
  sections?: LovelaceSectionConfig[];
}

export interface LovelaceSectionConfig {
  type?: string;
  title?: string;
  column_span?: number;
  cards?: LovelaceCardConfig[];
}

export interface LovelaceCardConfig {
  type: string;
  grid_options?: LovelaceGridOptions;
  features?: unknown[];
  [key: string]: unknown;
}
