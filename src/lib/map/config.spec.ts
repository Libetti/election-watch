import { describe, expect, it } from 'vitest';
import { DEFAULT_MAP_STYLE, MAPTILER_DATAVIZ_LIGHT_STYLE } from './config';

describe('map config', () => {
	it('uses MapTiler Dataviz Light as the default style', () => {
		expect(DEFAULT_MAP_STYLE).toBe(MAPTILER_DATAVIZ_LIGHT_STYLE);
		expect(DEFAULT_MAP_STYLE).toBe(
			`https://api.maptiler.com/maps/dataviz-light/style.json?key=${import.meta.env.PUBLIC_MAPTILER_KEY}`
		);
	});
});
