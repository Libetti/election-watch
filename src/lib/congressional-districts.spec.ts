import { describe, expect, it } from 'vitest';
import {
	getDistrictFeatureByGeoid,
	getDistrictLabel,
	getFeatureBounds,
	groupDistrictsByState,
	type CongressionalDistrictFeatureCollection
} from './congressional-districts';

const featureCollection: CongressionalDistrictFeatureCollection = {
	type: 'FeatureCollection',
	features: [
		{
			type: 'Feature',
			properties: {
				STATEFP: '06',
				CD119FP: '12',
				GEOIDFQ: '5001900US0612',
				GEOID: '0612',
				NAMELSAD: 'Congressional District 12',
				LSAD: 'C2',
				CDSESSN: '119',
				ALAND: 1,
				AWATER: 0
			},
			geometry: {
				type: 'Polygon',
				coordinates: [
					[
						[-122.6, 37.6],
						[-122.1, 37.6],
						[-122.1, 38.0],
						[-122.6, 38.0],
						[-122.6, 37.6]
					]
				]
			}
		},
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
						[-121.0, 36.0],
						[-120.5, 36.0],
						[-120.5, 36.5],
						[-121.0, 36.5],
						[-121.0, 36.0]
					]
				]
			}
		},
		{
			type: 'Feature',
			properties: {
				STATEFP: '10',
				CD119FP: '00',
				GEOIDFQ: '5001900US1000',
				GEOID: '1000',
				NAMELSAD: 'Congressional District (at Large)',
				LSAD: 'C2',
				CDSESSN: '119',
				ALAND: 1,
				AWATER: 0
			},
			geometry: {
				type: 'MultiPolygon',
				coordinates: [
					[
						[
							[-75.8, 38.4],
							[-75.0, 38.4],
							[-75.0, 39.8],
							[-75.8, 39.8],
							[-75.8, 38.4]
						]
					]
				]
			}
		}
	]
};

describe('congressional district helpers', () => {
	it('groups districts by state and sorts district rows numerically', () => {
		const groups = groupDistrictsByState(featureCollection);

		expect(groups.map((group) => group.stateName)).toEqual(['California', 'Delaware']);
		expect(groups[0]?.districts.map((district) => district.geoid)).toEqual(['0603', '0612']);
		expect(groups[0]?.districts.map((district) => district.districtLabel)).toEqual(['3', '12']);
		expect(groups[1]?.districts.map((district) => district.geoid)).toEqual(['1000']);
	});

	it('retains GEOID as the stable list key and derives district labels from CD119FP', () => {
		const groups = groupDistrictsByState(featureCollection);
		const californiaDistrict = groups[0]?.districts[0];

		expect(californiaDistrict?.geoid).toBe('0603');
		expect(getDistrictLabel('03')).toBe('3');
		expect(getDistrictLabel('00')).toBe('At-Large');
	});

	it('locates a feature by GEOID and computes its bounds', () => {
		const feature = getDistrictFeatureByGeoid(featureCollection, '1000');

		expect(feature?.properties.STATEFP).toBe('10');
		expect(feature ? getFeatureBounds(feature) : null).toEqual([
			[-75.8, 38.4],
			[-75.0, 39.8]
		]);
	});
});
