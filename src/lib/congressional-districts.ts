export type CongressionalDistrictProperties = {
	STATEFP: string;
	CD119FP: string;
	GEOIDFQ: string;
	GEOID: string;
	NAMELSAD: string;
	LSAD: string;
	CDSESSN: string;
	ALAND: number;
	AWATER: number;
};

export type CongressionalDistrictGeometry = {
	type: string;
	coordinates: unknown;
};

export type CongressionalDistrictFeature = {
	type: 'Feature';
	properties: CongressionalDistrictProperties;
	geometry: CongressionalDistrictGeometry;
};

export type CongressionalDistrictFeatureCollection = {
	type: 'FeatureCollection';
	features: CongressionalDistrictFeature[];
};

export type DistrictListItem = {
	geoid: string;
	stateFp: string;
	stateName: string;
	districtNumber: number;
	districtLabel: string;
};

export type DistrictStateGroup = {
	stateFp: string;
	stateName: string;
	districts: DistrictListItem[];
};

const STATE_NAMES_BY_FP: Record<string, string> = {
	'01': 'Alabama',
	'02': 'Alaska',
	'04': 'Arizona',
	'05': 'Arkansas',
	'06': 'California',
	'08': 'Colorado',
	'09': 'Connecticut',
	'10': 'Delaware',
	'11': 'District of Columbia',
	'12': 'Florida',
	'13': 'Georgia',
	'15': 'Hawaii',
	'16': 'Idaho',
	'17': 'Illinois',
	'18': 'Indiana',
	'19': 'Iowa',
	'20': 'Kansas',
	'21': 'Kentucky',
	'22': 'Louisiana',
	'23': 'Maine',
	'24': 'Maryland',
	'25': 'Massachusetts',
	'26': 'Michigan',
	'27': 'Minnesota',
	'28': 'Mississippi',
	'29': 'Missouri',
	'30': 'Montana',
	'31': 'Nebraska',
	'32': 'Nevada',
	'33': 'New Hampshire',
	'34': 'New Jersey',
	'35': 'New Mexico',
	'36': 'New York',
	'37': 'North Carolina',
	'38': 'North Dakota',
	'39': 'Ohio',
	'40': 'Oklahoma',
	'41': 'Oregon',
	'42': 'Pennsylvania',
	'44': 'Rhode Island',
	'45': 'South Carolina',
	'46': 'South Dakota',
	'47': 'Tennessee',
	'48': 'Texas',
	'49': 'Utah',
	'50': 'Vermont',
	'51': 'Virginia',
	'53': 'Washington',
	'54': 'West Virginia',
	'55': 'Wisconsin',
	'56': 'Wyoming',
	'60': 'American Samoa',
	'66': 'Guam',
	'69': 'Northern Mariana Islands',
	'72': 'Puerto Rico',
	'78': 'U.S. Virgin Islands'
};

export const getStateName = (stateFp: string) => STATE_NAMES_BY_FP[stateFp] ?? stateFp;

export const getDistrictSortNumber = (districtCode: string) =>
	districtCode === '00' ? 0 : Number.parseInt(districtCode, 10);

export const getDistrictLabel = (districtCode: string) =>
	districtCode === '00' ? 'At-Large' : String(getDistrictSortNumber(districtCode));

export const groupDistrictsByState = (
	featureCollection: CongressionalDistrictFeatureCollection
): DistrictStateGroup[] => {
	const grouped = new Map<string, DistrictListItem[]>();

	for (const feature of featureCollection.features) {
		const stateFp = feature.properties.STATEFP;
		const stateName = getStateName(stateFp);
		const districts = grouped.get(stateFp) ?? [];

		districts.push({
			geoid: feature.properties.GEOID,
			stateFp,
			stateName,
			districtNumber: getDistrictSortNumber(feature.properties.CD119FP),
			districtLabel: getDistrictLabel(feature.properties.CD119FP)
		});

		grouped.set(stateFp, districts);
	}

	return [...grouped.entries()]
		.map(([stateFp, districts]) => ({
			stateFp,
			stateName: getStateName(stateFp),
			districts: districts.sort(
				(left, right) => left.districtNumber - right.districtNumber || left.geoid.localeCompare(right.geoid)
			)
		}))
		.sort((left, right) => left.stateName.localeCompare(right.stateName));
};

export const getDistrictFeatureByGeoid = (
	featureCollection: CongressionalDistrictFeatureCollection,
	geoid: string
) => featureCollection.features.find((feature) => feature.properties.GEOID === geoid) ?? null;

const walkCoordinates = (value: unknown, visit: (lng: number, lat: number) => void) => {
	if (!Array.isArray(value)) {
		return;
	}

	if (
		value.length >= 2 &&
		typeof value[0] === 'number' &&
		typeof value[1] === 'number'
	) {
		visit(value[0], value[1]);
		return;
	}

	for (const entry of value) {
		walkCoordinates(entry, visit);
	}
};

export const getFeatureBounds = (
	feature: CongressionalDistrictFeature
): [[number, number], [number, number]] | null => {
	let minLng = Number.POSITIVE_INFINITY;
	let minLat = Number.POSITIVE_INFINITY;
	let maxLng = Number.NEGATIVE_INFINITY;
	let maxLat = Number.NEGATIVE_INFINITY;

	walkCoordinates(feature.geometry.coordinates, (lng, lat) => {
		minLng = Math.min(minLng, lng);
		minLat = Math.min(minLat, lat);
		maxLng = Math.max(maxLng, lng);
		maxLat = Math.max(maxLat, lat);
	});

	if (![minLng, minLat, maxLng, maxLat].every(Number.isFinite)) {
		return null;
	}

	return [
		[minLng, minLat],
		[maxLng, maxLat]
	];
};
