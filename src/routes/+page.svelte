<script lang="ts">
	import { DistrictSidebar, Map } from '$lib';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let selectedDistrictGeoid = $state<string | null>(null);
</script>

<div class="page">
	<DistrictSidebar
		districtGroups={data.districtGroups}
		{selectedDistrictGeoid}
		onSelect={(geoid) => {
			selectedDistrictGeoid = geoid;
		}}
	/>

	<div class="map-panel">
		<Map districtsGeoJson={data.districtsGeoJson} {selectedDistrictGeoid} />
	</div>
</div>

<style>
	.page {
		display: flex;
		width: 100vw;
		height: 100vh;
		overflow: hidden;
		background: linear-gradient(180deg, #eff6ff, #e2e8f0);
	}

	.map-panel {
		flex: 1;
		min-width: 0;
		height: 100%;
	}

	@media (max-width: 959px) {
		.page {
			position: relative;
		}
	}
</style>
