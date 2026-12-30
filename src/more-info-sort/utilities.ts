export function querySelectorsDeep(
  root: Document | Element | ShadowRoot | undefined,
  ...selectors: string[]
): Element | undefined {
  let currentNode = root;

  for (const selector of selectors) {
    currentNode = querySelectorDeep(currentNode, selector);

    if (!currentNode) {
      return undefined;
    }
  }

  return currentNode instanceof Element ? currentNode : undefined;
}

function querySelectorDeep(
  root: Document | Element | ShadowRoot | undefined,
  selector: string,
): Element | undefined {
  if (!root) {
    return undefined;
  }

  const match =
    root.querySelector(selector) ??
    (root instanceof Element && root.shadowRoot
      ? querySelectorDeep(root.shadowRoot, selector)
      : undefined);

  if (match) {
    return match;
  }

  for (const element of root.querySelectorAll('*')) {
    if (!element.shadowRoot) {
      continue;
    }

    const found = querySelectorDeep(element.shadowRoot, selector);

    if (found) {
      return found;
    }
  }
  return undefined;
}

export function observeDeep(
  root: Element | ShadowRoot | undefined,
  callback: () => void,
  observedRoots = new WeakSet<Element | ShadowRoot>(),
): void {
  if (!root || observedRoots.has(root)) {
    return;
  }

  observedRoots.add(root);

  new MutationObserver((mutations) => {
    callback();

    for (const mutation of mutations) {
      for (const addedNode of mutation.addedNodes) {
        if (addedNode instanceof Element) {
          scanShadowRoots(addedNode, callback, observedRoots);
        }
      }
    }
  }).observe(root, { childList: true, subtree: true });

  scanShadowRoots(root, callback, observedRoots);
}

function scanShadowRoots(
  container: Element | ShadowRoot,
  callback: () => void,
  observedRoots: WeakSet<Element | ShadowRoot>,
): void {
  if (container instanceof Element && container.shadowRoot) {
    observeDeep(container.shadowRoot, callback, observedRoots);
  }

  for (const child of container.querySelectorAll('*')) {
    if (child.shadowRoot) {
      observeDeep(child.shadowRoot, callback, observedRoots);
    }
  }
}
