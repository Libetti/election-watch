import { PUBLIC_MAPTILER_KEY } from "$env/static/public";
export const MAPTILER_DATAVIZ_LIGHT_STYLE = `https://api.maptiler.com/maps/dataviz-light/style.json?key=${PUBLIC_MAPTILER_KEY}`;
export const DEFAULT_MAP_STYLE = MAPTILER_DATAVIZ_LIGHT_STYLE;

export const DEFAULT_MAP_CENTER: [number, number] = [-98.5795, 39.8283];

export const DEFAULT_MAP_ZOOM = 3.25;
