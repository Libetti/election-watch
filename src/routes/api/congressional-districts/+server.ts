import { json } from '@sveltejs/kit';
import { readCongressionalDistrictsSnapshot } from '$lib/server/congressional-districts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	try {
		const geojson = await readCongressionalDistrictsSnapshot();

		return Response.json(geojson, {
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
