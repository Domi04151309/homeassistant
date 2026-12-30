import cytoscape, {
  BaseLayoutOptions,
  Core,
  ElementDefinition,
} from 'cytoscape';
import dagre from 'cytoscape-dagre';
import { getMdiDataUri } from './mdi.js';
import { getThemeColor, NetworkGraphData } from './utilities.js';

cytoscape.use(dagre);

export function createCytoscapeGraph(element: HTMLElement): Core {
  const primaryColor = getThemeColor(element, '--primary-color');
  const accentColor = getThemeColor(element, '--accent-color');
  const primaryTextColor = getThemeColor(element, '--primary-text-color');
  const secondaryTextColor = getThemeColor(element, '--secondary-text-color');
  const primaryBackgroundColor = getThemeColor(
    element,
    '--primary-background-color',
  );

  const cy = cytoscape({
    container: element,
    elements: [],
    layout: { name: 'null' },
    style: [
      {
        selector: 'node',
        style: {
          width: 24,
          height: 24,
          'background-color': primaryColor,
          'background-image': (element) =>
            getMdiDataUri(
              element.data('icon') as string | undefined,
              primaryTextColor,
            ),
          'background-fit': 'contain',
          label: 'data(name)',
          color: primaryTextColor,
          'font-family': 'system-ui',
          'text-valign': 'bottom',
          'text-margin-y': 2,
        },
      },
      {
        selector: 'node[group = "hub"]',
        style: {
          'background-color': accentColor,
        },
      },
      {
        selector: 'node[group = "disconnected"]',
        style: {
          'background-color': primaryBackgroundColor,
          'background-image': (element) =>
            getMdiDataUri(
              element.data('icon') as string | undefined,
              secondaryTextColor,
            ),
          color: secondaryTextColor,
        },
      },
      {
        selector: 'edge',
        style: {
          'line-color': secondaryTextColor,
          label: 'data(label)',
          color: secondaryTextColor,
          'font-family': 'system-ui',
          'text-outline-color': primaryBackgroundColor,
        },
      },
      {
        selector:
          'edge[label = "DECT"], edge[label = "WLAN"], edge[label = "Zigbee"]',
        style: {
          'line-style': 'dashed',
          'line-dash-pattern': [4, 4],
        },
      },
      {
        selector: 'edge[?disconnected]',
        style: {
          opacity: 0,
          label: '',
        },
      },
    ],
  });

  cy.on('zoom layoutstop', () => {
    cy.nodes().style('font-size', 12 / cy.zoom());
    cy.edges().style('font-size', Math.min(6, 12 / cy.zoom()));
    cy.edges().style('text-outline-width', Math.min(1, 2 / cy.zoom()));
    cy.edges().style('width', 1 / cy.zoom());
  });

  return cy;
}

export function updateCytoscapeGraph(cy: Core, data: NetworkGraphData): void {
  const nodes = new Map(data.nodes.map((node) => [node.id, node]));

  const nodeElements: ElementDefinition[] = data.nodes
    .toSorted(
      (a, b) =>
        Number(b.group === 'disconnected') -
          Number(a.group === 'disconnected') || b.name.localeCompare(a.name),
    )
    .map((node) => ({ data: node }));

  const edgeElements: ElementDefinition[] = data.links
    .filter((link) => nodes.has(link.source) && nodes.has(link.target))
    .toSorted(
      (a, b) =>
        Number(nodes.get(b.target)?.group === 'disconnected') -
          Number(nodes.get(a.target)?.group === 'disconnected') ||
        (nodes.get(b.target)?.name ?? '').localeCompare(
          nodes.get(a.target)?.name ?? '',
        ),
    )
    .map((link) => ({
      data: {
        source: link.source,
        target: link.target,
        label: link.label,
        disconnected: nodes.get(link.target)?.group === 'disconnected',
      },
    }));

  const elements = [...nodeElements, ...edgeElements];
  const key = JSON.stringify(elements);

  if (key === cy.scratch('key')) {
    return;
  }

  // eslint-disable-next-line unicorn/consistent-boolean-name
  const fit = cy.elements().length === 0;

  cy.batch(() => {
    cy.elements().remove();
    cy.add(elements);
  });

  cy.scratch('key', key);

  cy.layout({
    name: 'dagre',
    rankDir: 'LR',
    nodeSep: 18,
    rankSep: 120,
    fit,
  } as BaseLayoutOptions).run();
}
