import { afterEach, describe, expect, it, vi } from 'vitest';
import { CONGRESSIONAL_DISTRICTS_SNAPSHOT_PATH } from '$lib/map/config';
import { GET } from '../../routes/api/congressional-districts/+server';

describe('GET /api/congressional-districts', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('serves the repo-backed congressional district snapshot as GeoJSON', async () => {
		const response = await GET({} as unknown as Parameters<typeof GET>[0]);

		expect(response.status).toBe(200);
		expect(response.headers.get('cache-control')).toBe('public, max-age=3600');
		expect(response.headers.get('content-type')).toContain('application/geo+json');

		const payload = (await response.json()) as {
			type: string;
			features: unknown[];
		};

		expect(CONGRESSIONAL_DISTRICTS_SNAPSHOT_PATH).toBe('/data/congressional-districts.geojson');
		expect(payload.type).toBe('FeatureCollection');
		expect(payload.features.length).toBeGreaterThan(400);
	});
});
