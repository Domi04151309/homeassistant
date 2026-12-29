import {
  LitElement,
  html,
  css,
  CSSResult,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { Core } from 'cytoscape';
import { getNetworkGraph } from './network-graph.js';
import {
  createCytoscapeGraph,
  updateCytoscapeGraph,
} from './cytoscape-graph.js';
import { customElement, property } from 'lit/decorators.js';
import {
  HomeAssistant,
  LovelaceConfigForm,
  LovelaceGridOptions,
} from '../utilities/types.js';

export interface NetworkCardConfig {
  installation: 'home' | 'parents';
  internet: string;
  ignore: string[];
}

@customElement('network-card')
export class NetworkCard extends LitElement {
  static styles: CSSResult = css`
    :host {
      display: block;
      height: 100%;
      text-align: center;
    }

    #graph {
      position: fixed;
      inset: 0;
      height: 100%;
      text-align: initial;
    }

    :host(.editMode) > #graph {
      position: static;
    }

    a {
      color: var(--secondary-text-color);
    }

    :host(.editMode) > a {
      display: none;
    }
  `;

  static getConfigForm(): LovelaceConfigForm {
    return {
      schema: [
        {
          name: 'installation',
          required: true,
          selector: {
            select: {
              mode: 'box',
              box_max_columns: 2,
              options: [
                { label: 'Home', value: 'home' },
                { label: 'Parents', value: 'parents' },
              ],
            },
          },
        },
        {
          name: 'internet',
          required: true,
          selector: { entity: { domain: 'binary_sensor' } },
        },
        {
          name: 'ignore',
          required: false,
          selector: { entity: { domain: 'device_tracker', multiple: true } },
        },
      ],
    };
  }

  static getStubConfig(hass: HomeAssistant): NetworkCardConfig {
    const states = Object.keys(hass.states ?? {});

    const internet =
      states.find(
        (entityId) =>
          entityId.startsWith('binary_sensor.') &&
          entityId.includes('connection'),
      ) ?? '';

    const ignore = states.filter(
      (entityId) =>
        entityId.startsWith('device_tracker.') &&
        (entityId.includes('fritz') ||
          entityId.includes('openwrt') ||
          entityId.includes('hue')),
    );

    return {
      installation: 'home',
      internet,
      ignore,
    };
  }

  private graph: Core | undefined = undefined;

  private resizeObserver: ResizeObserver | undefined = undefined;

  @property({ attribute: false })
  public hass: HomeAssistant | undefined = undefined;

  @property({ type: Object })
  public config: NetworkCardConfig | undefined = undefined;

  @property({ type: Boolean })
  public editMode: boolean = false;

  private initializeGraph(): void {
    const container = this.shadowRoot?.getElementById('graph');

    if (!container || this.graph) {
      return;
    }

    this.graph = createCytoscapeGraph(container);

    this.classList.toggle('editMode', this.editMode);
    this.updateGraphData();
  }

  private updateGraphData(): void {
    if (!this.hass || !this.config || !this.graph) {
      return;
    }

    const updatedData = getNetworkGraph(this.hass, this.config);
    updateCytoscapeGraph(this.graph, updatedData);
  }

  private initializeResizeObserver(): void {
    const container = this.shadowRoot?.getElementById('graph');

    if (!container || this.resizeObserver) {
      return;
    }

    this.resizeObserver = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
        this.graph?.resize().fit(undefined, 30);
      }
    });

    this.resizeObserver.observe(container);
  }

  firstUpdated(): void {
    this.initializeGraph();
    this.initializeResizeObserver();
  }

  connectedCallback(): void {
    super.connectedCallback();

    if (!this.hasUpdated) {
      return;
    }

    this.initializeGraph();
    this.initializeResizeObserver();
  }

  updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);

    if (changedProperties.has('editMode')) {
      this.classList.toggle('editMode', this.editMode);
    }

    if (changedProperties.has('hass') && this.hass) {
      this.updateGraphData();
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();

    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;

    this.graph?.destroy();
    this.graph = undefined;
  }

  render(): TemplateResult {
    return html`
      <div id="graph"></div>
      <a
        href="/config/entities?status=disabled&entity_domain=device_tracker"
        title="Disabled device trackers"
      >
        <ha-icon icon="mdi:eye-outline"></ha-icon>
      </a>
    `;
  }

  setConfig(config: Partial<NetworkCardConfig>): void {
    this.config = {
      installation: 'home',
      internet: '',
      ignore: [],
      ...config,
    };
  }

  getCardSize(): number {
    return 10;
  }

  getGridOptions(): LovelaceGridOptions {
    return {
      rows: 10,
      columns: 'full',
      min_rows: 0.5,
      max_rows: 10,
    };
  }
}

globalThis.customCards ??= [];
globalThis.customCards.push({
  type: 'network-card',
  name: 'Network card',
  description: 'Shows the network as a graph.',
  preview: false,
});
