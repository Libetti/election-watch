import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { json } from '@sveltejs/kit';
import { CONGRESSIONAL_DISTRICTS_SNAPSHOT_PATH } from '$lib/map/config';
import type { RequestHandler } from './$types';

const congressionalDistrictsSnapshotFile = resolve(
	process.cwd(),
	'static',
	CONGRESSIONAL_DISTRICTS_SNAPSHOT_PATH.slice(1)
);

export const GET: RequestHandler = async () => {
	try {
		const geojson = await readFile(congressionalDistrictsSnapshotFile, 'utf8');

		return new Response(geojson, {
			headers: {
				'cache-control': 'public, max-age=3600',
				'content-type': 'application/geo+json; charset=utf-8'
			}
		});
	} catch (error) {
		console.error('Failed to load congressional district GeoJSON snapshot.', error);

		return json(
			{ message: 'Failed to load congressional district GeoJSON snapshot.' },
			{ status: 500 }
		);
	}
};
