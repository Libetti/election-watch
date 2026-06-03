import { PUBLIC_MAPTILER_KEY } from "$env/static/public";
import type {
	FillLayerSpecification,
	GeoJSONSourceSpecification,
	LineLayerSpecification
} from "maplibre-gl";

export const MAPTILER_DATAVIZ_LIGHT_STYLE = `https://api.maptiler.com/maps/dataviz-light/style.json?key=${PUBLIC_MAPTILER_KEY}`;
export const DEFAULT_MAP_STYLE = MAPTILER_DATAVIZ_LIGHT_STYLE;

export const DEFAULT_MAP_CENTER: [number, number] = [-98.5795, 39.8283];

export const DEFAULT_MAP_ZOOM = 3.25;

export const CONGRESSIONAL_DISTRICTS_SOURCE_ID = "congressional-districts";
export const CONGRESSIONAL_DISTRICTS_FILL_LAYER_ID = "congressional-districts-fill";
export const CONGRESSIONAL_DISTRICTS_LINE_LAYER_ID = "congressional-districts-line";
export const CONGRESSIONAL_DISTRICTS_PROXY_PATH = "/api/congressional-districts";
export const CONGRESSIONAL_DISTRICTS_SNAPSHOT_PATH = "/data/congressional-districts.geojson";

export const CONGRESSIONAL_DISTRICTS_SOURCE: GeoJSONSourceSpecification = {
	type: "geojson",
	data: CONGRESSIONAL_DISTRICTS_PROXY_PATH
};

export const CONGRESSIONAL_DISTRICTS_FILL_LAYER: FillLayerSpecification = {
	id: CONGRESSIONAL_DISTRICTS_FILL_LAYER_ID,
	type: "fill",
	source: CONGRESSIONAL_DISTRICTS_SOURCE_ID,
	paint: {
		"fill-color": "#1d4ed8",
		"fill-opacity": 0.08
	}
};

export const CONGRESSIONAL_DISTRICTS_LINE_LAYER: LineLayerSpecification = {
	id: CONGRESSIONAL_DISTRICTS_LINE_LAYER_ID,
	type: "line",
	source: CONGRESSIONAL_DISTRICTS_SOURCE_ID,
	paint: {
		"line-color": "#1e3a8a",
		"line-opacity": 0.75,
		"line-width": 1
	}
};
