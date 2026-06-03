import { describe, expect, it } from 'vitest';
import {
	CONGRESSIONAL_DISTRICTS_FILL_LAYER,
	CONGRESSIONAL_DISTRICTS_LINE_LAYER,
	CONGRESSIONAL_DISTRICTS_PROXY_PATH,
	CONGRESSIONAL_DISTRICTS_SNAPSHOT_PATH,
	CONGRESSIONAL_DISTRICTS_SOURCE,
	CONGRESSIONAL_DISTRICTS_SOURCE_ID,
	DEFAULT_MAP_STYLE,
	MAPTILER_DATAVIZ_LIGHT_STYLE
} from './config';

describe('map config', () => {
	it('uses MapTiler Dataviz Light as the default style', () => {
		expect(DEFAULT_MAP_STYLE).toBe(MAPTILER_DATAVIZ_LIGHT_STYLE);
		expect(DEFAULT_MAP_STYLE).toMatch(
			/^https:\/\/api\.maptiler\.com\/maps\/dataviz-light\/style\.json\?key=.+$/
		);
	});

	it('defines a proxied GeoJSON source for congressional districts', () => {
		expect(CONGRESSIONAL_DISTRICTS_PROXY_PATH).toBe('/api/congressional-districts');
		expect(CONGRESSIONAL_DISTRICTS_SNAPSHOT_PATH).toBe('/data/congressional-districts.geojson');
		expect(CONGRESSIONAL_DISTRICTS_SOURCE).toEqual({
			type: 'geojson',
			data: CONGRESSIONAL_DISTRICTS_PROXY_PATH
		});
	});

	it('keeps the congressional district fill and line layers on the same source', () => {
		expect(CONGRESSIONAL_DISTRICTS_FILL_LAYER.source).toBe(CONGRESSIONAL_DISTRICTS_SOURCE_ID);
		expect(CONGRESSIONAL_DISTRICTS_LINE_LAYER.source).toBe(CONGRESSIONAL_DISTRICTS_SOURCE_ID);
	});
});
