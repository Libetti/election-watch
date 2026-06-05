import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	CONGRESSIONAL_DISTRICTS_FILL_LAYER,
	CONGRESSIONAL_DISTRICTS_LINE_LAYER,
	CONGRESSIONAL_DISTRICTS_SOURCE,
	CONGRESSIONAL_DISTRICTS_SOURCE_ID,
	DEFAULT_MAP_CENTER,
	DEFAULT_MAP_STYLE,
	DEFAULT_MAP_ZOOM
} from '$lib/map/config';
import type { CongressionalDistrictFeatureCollection } from '$lib/congressional-districts';
import type {
	FillLayerSpecification,
	GeoJSONSourceSpecification,
	LineLayerSpecification
} from 'maplibre-gl';

type MapOptions = {
	container: HTMLDivElement;
	style: string;
	center: [number, number];
	zoom: number;
};

const removeSpy = vi.fn();
const addSourceSpy = vi.fn();
const addLayerSpy = vi.fn();
const fitBoundsSpy = vi.fn();
const mapConstructor = vi.fn((options: MapOptions) => options);
const loadHandlers: Array<() => void> = [];

class MockMap {
	constructor(options: MapOptions) {
		mapConstructor(options);
	}

	on(event: string, handler: () => void) {
		if (event === 'load') {
			loadHandlers.push(handler);
			handler();
		}
	}

	addSource(id: string, source: GeoJSONSourceSpecification) {
		addSourceSpy(id, source);
	}

	addLayer(layer: FillLayerSpecification | LineLayerSpecification) {
		addLayerSpy(layer);
	}

	fitBounds(bounds: [[number, number], [number, number]], options: object) {
		fitBoundsSpy(bounds, options);
	}

	remove() {
		removeSpy();
	}
}

vi.mock('$lib/map/maplibre', () => ({
	maplibregl: {
		Map: MockMap
	}
}));

const loadMapComponent = async () => import('./Map.svelte').then((module) => module.default);

const getMapOptions = () => {
	expect(mapConstructor).toHaveBeenCalledTimes(1);
	const options = mapConstructor.mock.calls.at(0)?.[0];
	expect(options).toBeDefined();
	return options as MapOptions;
};

describe('Map.svelte', () => {
	beforeEach(() => {
		mapConstructor.mockClear();
		removeSpy.mockClear();
		addSourceSpy.mockClear();
		addLayerSpy.mockClear();
		fitBoundsSpy.mockClear();
		loadHandlers.length = 0;
	});

	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('renders the map container', async () => {
		const { unmount } = render(await loadMapComponent());

		await expect.element(page.getByTestId('map-container')).toBeInTheDocument();

		unmount();
	});

	it('initializes MapLibre with default options', async () => {
		const { unmount } = render(await loadMapComponent());

		const options = getMapOptions();
		expect(options.style).toBe(DEFAULT_MAP_STYLE);
		expect(options.center).toEqual(DEFAULT_MAP_CENTER);
		expect(options.zoom).toBe(DEFAULT_MAP_ZOOM);
		expect(options.container).toBeInstanceOf(HTMLDivElement);

		unmount();
	});

	it('adds the congressional district source and layers on load by default', async () => {
		const { unmount } = render(await loadMapComponent());

		expect(addSourceSpy).toHaveBeenCalledWith(
			CONGRESSIONAL_DISTRICTS_SOURCE_ID,
			CONGRESSIONAL_DISTRICTS_SOURCE
		);
		expect(addLayerSpy).toHaveBeenNthCalledWith(1, CONGRESSIONAL_DISTRICTS_FILL_LAYER);
		expect(addLayerSpy).toHaveBeenNthCalledWith(2, CONGRESSIONAL_DISTRICTS_LINE_LAYER);

		unmount();
	});

	it('supports overriding style and viewport props', async () => {
		const customCenter: [number, number] = [-77.0369, 38.9072];
		const customZoom = 8;
		const customStyle = 'https://example.com/style.json';

		const { unmount } = render(await loadMapComponent(), {
			initialCenter: customCenter,
			initialZoom: customZoom,
			styleUrl: customStyle
		});

		const options = getMapOptions();
		expect(options.center).toEqual(customCenter);
		expect(options.zoom).toBe(customZoom);
		expect(options.style).toBe(customStyle);

		unmount();
	});

	it('skips the congressional district overlay when disabled', async () => {
		const { unmount } = render(await loadMapComponent(), {
			showCongressionalDistricts: false
		});

		expect(addSourceSpy).not.toHaveBeenCalled();
		expect(addLayerSpy).not.toHaveBeenCalled();

		unmount();
	});

	it('removes the map on unmount', async () => {
		const { unmount } = render(await loadMapComponent());

		unmount();

		expect(removeSpy).toHaveBeenCalledTimes(1);
	});

	it('flies to the selected district when a matching GEOID is provided', async () => {
		const districtsGeoJson: CongressionalDistrictFeatureCollection = {
			type: 'FeatureCollection',
			features: [
				{
					type: 'Feature',
					properties: {
						STATEFP: '06',
						CD119FP: '03',
						GEOIDFQ: '5001900US0603',
						GEOID: '0603',
						NAMELSAD: 'Congressional District 3',
						LSAD: 'C2',
						CDSESSN: '119',
						ALAND: 1,
						AWATER: 0
					},
					geometry: {
						type: 'Polygon',
						coordinates: [
							[
								[-121, 36],
								[-120, 36],
								[-120, 37],
								[-121, 37],
								[-121, 36]
							]
						]
					}
				}
			]
		};

		const { unmount } = render(await loadMapComponent(), {
			districtsGeoJson,
			selectedDistrictGeoid: '0603'
		});

		await vi.waitFor(() => {
			expect(fitBoundsSpy).toHaveBeenCalledWith(
				[
					[-121, 36],
					[-120, 37]
				],
				{
					padding: 48,
					duration: 1200,
					maxZoom: 8
				}
			);
		});

		unmount();
	});

	it('does not fly when the selected GEOID is missing from the dataset', async () => {
		const districtsGeoJson: CongressionalDistrictFeatureCollection = {
			type: 'FeatureCollection',
			features: []
		};

		const { unmount } = render(await loadMapComponent(), {
			districtsGeoJson,
			selectedDistrictGeoid: '9999'
		});

		expect(fitBoundsSpy).not.toHaveBeenCalled();

		unmount();
	});
});
