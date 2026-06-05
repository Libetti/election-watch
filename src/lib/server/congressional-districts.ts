import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { CONGRESSIONAL_DISTRICTS_SNAPSHOT_PATH } from '$lib/map/config';
import type { CongressionalDistrictFeatureCollection } from '$lib/congressional-districts';

const congressionalDistrictsSnapshotFile = resolve(
	process.cwd(),
	'static',
	CONGRESSIONAL_DISTRICTS_SNAPSHOT_PATH.slice(1)
);

export const readCongressionalDistrictsSnapshot = async () => {
	const geojson = await readFile(congressionalDistrictsSnapshotFile, 'utf8');
	return JSON.parse(geojson) as CongressionalDistrictFeatureCollection;
};
