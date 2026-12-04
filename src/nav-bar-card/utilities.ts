const PANEL_ORDER_KEY = 'PANEL_ORDER_KEY';

export function getPanelOrder(): string[] {
  return JSON.parse(localStorage.getItem(PANEL_ORDER_KEY) ?? '[]') as string[];
}

export function setPanelOrder(value: string[]): void {
  localStorage.setItem(PANEL_ORDER_KEY, JSON.stringify(value));
}
