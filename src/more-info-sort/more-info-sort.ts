import { observeDeep, querySelectorsDeep } from './utilities';

function sortTiles(): void {
  if (new URLSearchParams(globalThis.location.search).has('edit')) {
    return;
  }

  const list = querySelectorsDeep(
    document,
    'ha-more-info-dialog',
    'hui-section',
    'ha-sortable .container',
  );

  if (!list) {
    return;
  }

  const sortedItems = [...list.children]
    .map((element): [Element, string] => [
      element,
      querySelectorsDeep(element, 'ha-tile-info', '.primary')?.textContent ??
        '',
    ])
    .toSorted(([, firstTitle], [, secondTitle]) =>
      firstTitle.localeCompare(secondTitle, undefined, { sensitivity: 'base' }),
    );

  for (const [index, [element]] of sortedItems.entries()) {
    if (element instanceof HTMLElement) {
      element.style.order = index.toString();
    }
  }
}

observeDeep(document.body, sortTiles);
