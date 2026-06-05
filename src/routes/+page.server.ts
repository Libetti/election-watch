import { groupDistrictsByState } from '$lib/congressional-districts';
import { readCongressionalDistrictsSnapshot } from '$lib/server/congressional-districts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const districtsGeoJson = await readCongressionalDistrictsSnapshot();

	return {
		districtGroups: groupDistrictsByState(districtsGeoJson),
		districtsGeoJson
	};
};
