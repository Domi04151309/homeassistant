import * as mdiIcons from '@mdi/js';

export function getMdiDataUri(
  iconName: string | undefined,
  color: string,
): string {
  const camelCase =
    iconName?.replaceAll(/[:-](.)/g, (_, character: string) =>
      character.toUpperCase(),
    ) ?? '';

  const pathData =
    (mdiIcons as Record<string, string | undefined>)[camelCase] ??
    mdiIcons.mdiHelp;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="-8 -8 40 40" fill="${color}"><path d="${pathData}"/></svg>`;
  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  return uri;
}
