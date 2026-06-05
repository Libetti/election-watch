<script lang="ts">
	import { onMount } from 'svelte';
	import {
		getDistrictFeatureByGeoid,
		getFeatureBounds,
		type CongressionalDistrictFeatureCollection
	} from '$lib/congressional-districts';
	import { maplibregl } from '$lib/map/maplibre';
	import {
		CONGRESSIONAL_DISTRICTS_FILL_LAYER,
		CONGRESSIONAL_DISTRICTS_LINE_LAYER,
		CONGRESSIONAL_DISTRICTS_SOURCE,
		CONGRESSIONAL_DISTRICTS_SOURCE_ID,
		DEFAULT_MAP_CENTER,
		DEFAULT_MAP_STYLE,
		DEFAULT_MAP_ZOOM
	} from '$lib/map/config';

	type LngLat = [number, number];

	let {
		initialCenter = DEFAULT_MAP_CENTER,
		initialZoom = DEFAULT_MAP_ZOOM,
		styleUrl = DEFAULT_MAP_STYLE,
		showCongressionalDistricts = true,
		districtsGeoJson = null,
		selectedDistrictGeoid = null,
		className = ''
	}: {
		initialCenter?: LngLat;
		initialZoom?: number;
		styleUrl?: string;
		showCongressionalDistricts?: boolean;
		districtsGeoJson?: CongressionalDistrictFeatureCollection | null;
		selectedDistrictGeoid?: string | null;
		className?: string;
	} = $props();

	let container: HTMLDivElement;
	let map: maplibregl.Map | null = null;
	let mapLoaded = $state(false);

	const flyToSelectedDistrict = () => {
		if (!map || !mapLoaded || !districtsGeoJson || !selectedDistrictGeoid) {
			return;
		}

		const feature = getDistrictFeatureByGeoid(districtsGeoJson, selectedDistrictGeoid);
		const bounds = feature ? getFeatureBounds(feature) : null;

		if (!bounds) {
			return;
		}

		map.fitBounds(bounds, {
			padding: 48,
			duration: 1200,
			maxZoom: 8
		});
	};

	$effect(() => {
		flyToSelectedDistrict();
	});

	onMount(() => {
		const instance = new maplibregl.Map({
			container,
			style: styleUrl,
			center: initialCenter,
			zoom: initialZoom
		});
		map = instance;

		instance.on('load', () => {
			mapLoaded = true;
			flyToSelectedDistrict();

			if (!showCongressionalDistricts) {
				return;
			}

			instance.addSource(CONGRESSIONAL_DISTRICTS_SOURCE_ID, CONGRESSIONAL_DISTRICTS_SOURCE);
			instance.addLayer(CONGRESSIONAL_DISTRICTS_FILL_LAYER);
			instance.addLayer(CONGRESSIONAL_DISTRICTS_LINE_LAYER);
		});

		return () => {
			instance.remove();
			map = null;
			mapLoaded = false;
		};
	});
</script>

<div
	bind:this={container}
	class={`map-shell ${className}`.trim()}
	data-testid="map-container"
	aria-label="Election map"
></div>

<style>
	.map-shell {
		width: 100%;
		height: 100%;
	}
</style>
