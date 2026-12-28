import { css, CSSResult } from 'lit-element';
import { LovelaceGridOptions } from '../utilities/types';

export const styles: CSSResult = css`
  .list {
    display: flex;
    box-sizing: border-box;
    flex-direction: column;
    width: 100%;
    padding: 10px;
    gap: 10px;
  }

  .item {
    display: grid;
    align-items: center;
    grid-template-columns: 36px auto;
    gap: 10px;
  }

  .icon {
    justify-self: center;
    font-weight: bold;
    color: var(--state-icon-color);
  }

  .warn {
    color: var(--orange-color);
  }

  .error {
    color: var(--red-color);
  }

  .primary {
    font-size: var(--ha-font-size-m);
    font-weight: var(--ha-font-weight-medium);
    line-height: var(--ha-line-height-normal);
    letter-spacing: 0.1px;
    color: var(--primary-text-color);
  }

  .secondary {
    font-size: var(--ha-font-size-s);
    font-weight: var(--ha-font-weight-normal);
    line-height: var(--ha-line-height-condensed);
    letter-spacing: 0.4px;
    color: var(--secondary-text-color);
  }
`;

export const cardSize: number = 12;

export const gridOptions: LovelaceGridOptions = {
  rows: 'auto',
  columns: 'full',
  min_rows: 12,
  max_rows: 12,
};
