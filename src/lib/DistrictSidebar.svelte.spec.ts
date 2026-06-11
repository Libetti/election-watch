import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { DistrictStateGroup } from './congressional-districts';

const districtGroups: DistrictStateGroup[] = [
	{
		stateFp: '06',
		stateName: 'California',
		districts: [
			{ geoid: '0603', stateFp: '06', stateName: 'California', districtNumber: 3, districtLabel: '3' },
			{ geoid: '0612', stateFp: '06', stateName: 'California', districtNumber: 12, districtLabel: '12' }
		]
	},
	{
		stateFp: '10',
		stateName: 'Delaware',
		districts: [
			{
				geoid: '1000',
				stateFp: '10',
				stateName: 'Delaware',
				districtNumber: 0,
				districtLabel: 'At-Large'
			}
		]
	}
];

const loadSidebar = async () => import('./DistrictSidebar.svelte').then((module) => module.default);

describe('DistrictSidebar.svelte', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('renders a caret toggle that hides and shows the panel', async () => {
		render(await loadSidebar(), { districtGroups });

		const toggle = page.getByRole('button', { name: 'Collapse districts panel' });
		await expect.element(toggle).toHaveAttribute('aria-expanded', 'true');
		await expect.element(toggle).toHaveAttribute('aria-label', 'Collapse districts panel');
		await expect.element(page.getByTestId('district-sidebar')).toHaveAttribute('data-open', 'true');

		await toggle.click();

		await expect.element(page.getByRole('button', { name: 'Expand districts panel' })).toHaveAttribute(
			'aria-label',
			'Expand districts panel'
		);
		await expect.element(page.getByTestId('district-sidebar')).toHaveAttribute('data-open', 'false');
	});

	it('renders state headings with accordion groups collapsed by default', async () => {
		render(await loadSidebar(), { districtGroups });

		const californiaToggle = page.getByRole('button', { name: 'California 2' });
		const delawareToggle = page.getByRole('button', { name: 'Delaware 1' });

		await expect.element(californiaToggle).toBeInTheDocument();
		await expect.element(delawareToggle).toBeInTheDocument();
		await expect.element(californiaToggle).toHaveAttribute('aria-expanded', 'false');
		await expect.element(delawareToggle).toHaveAttribute('aria-expanded', 'false');
	});

	it('can reopen the panel after hiding it', async () => {
		render(await loadSidebar(), { districtGroups });

		await page.getByRole('button', { name: 'Collapse districts panel' }).click();
		await page.getByRole('button', { name: 'Expand districts panel' }).click();

		await expect.element(page.getByRole('button', { name: 'Collapse districts panel' })).toHaveAttribute(
			'aria-expanded',
			'true'
		);
		await expect.element(page.getByRole('button', { name: 'Collapse districts panel' })).toHaveAttribute(
			'aria-label',
			'Collapse districts panel'
		);
		await expect.element(page.getByTestId('district-sidebar')).toHaveAttribute('data-open', 'true');
	});

	it('renders district rows with only district labels and reports selection', async () => {
		const onSelect = vi.fn();

		render(await loadSidebar(), {
			districtGroups,
			selectedDistrictGeoid: '0612',
			onSelect
		});

		await page.getByRole('button', { name: 'California 2' }).click();

		await expect.element(page.getByText('3')).toBeInTheDocument();
		await expect.element(page.getByText('12')).toBeInTheDocument();
		await expect.element(page.getByText('12')).toHaveAttribute('aria-pressed', 'true');
		await expect.element(page.getByText('California district 12')).not.toBeInTheDocument();

		await page.getByText('3').click();

		expect(onSelect).toHaveBeenCalledWith('0603');
	});
});
