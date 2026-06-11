<script lang="ts">
	import { slide } from 'svelte/transition';
	import type { DistrictStateGroup } from '$lib/congressional-districts';

	let {
		districtGroups,
		selectedDistrictGeoid = null,
		onSelect = () => {}
	}: {
		districtGroups: DistrictStateGroup[];
		selectedDistrictGeoid?: string | null;
		onSelect?: (geoid: string) => void;
	} = $props();

	let isOpen = $state(true);
	let openGroups = $state<Record<string, boolean>>({});

	function toggleSidebar() {
		isOpen = !isOpen;
	}

	function toggleGroup(stateFp: string) {
		openGroups = {
			...openGroups,
			[stateFp]: !openGroups[stateFp]
		};
	}
</script>

<aside
	id="district-sidebar"
	class:open={isOpen}
	class="district-sidebar"
	data-open={isOpen}
	data-testid="district-sidebar"
	aria-label="Congressional districts"
>
	<button
		type="button"
		class="sidebar-toggle"
		aria-controls="district-sidebar"
		aria-expanded={isOpen}
		aria-label={isOpen ? 'Collapse districts panel' : 'Expand districts panel'}
		data-testid="district-sidebar-toggle"
		onclick={toggleSidebar}
	>
		<span aria-hidden="true">{isOpen ? '<' : '>'}</span>
	</button>

	<div class="sidebar-header">
		<h2>Districts</h2>
		<p>{districtGroups.length} states and territories</p>
	</div>

	<div class="group-list">
		{#each districtGroups as group (group.stateFp)}
			<section class="district-group" data-testid={`district-group-${group.stateFp}`}>
				<button
					type="button"
					class="group-summary"
					aria-expanded={openGroups[group.stateFp] ? 'true' : 'false'}
					aria-controls={`district-group-panel-${group.stateFp}`}
					onclick={() => toggleGroup(group.stateFp)}
				>
					<span>{group.stateName}</span>
					<span>{group.districts.length}</span>
				</button>

				{#if openGroups[group.stateFp]}
					<div id={`district-group-panel-${group.stateFp}`} transition:slide={{ duration: 180 }}>
						<table class="district-table" aria-label={`${group.stateName} districts`}>
							<thead>
								<tr>
									<th scope="col">District</th>
								</tr>
							</thead>
							<tbody>
								{#each group.districts as district (district.geoid)}
									<tr>
										<td>
											<button
												type="button"
												class:selected={district.geoid === selectedDistrictGeoid}
												aria-pressed={district.geoid === selectedDistrictGeoid}
												onclick={() => onSelect(district.geoid)}
											>
												{district.districtLabel}
											</button>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			</section>
		{/each}
	</div>
</aside>

<style>
	.sidebar-toggle {
		position: absolute;
		top: 1rem;
		right: calc(-1 * var(--toggle-width));
		z-index: 30;
		display: grid;
		place-items: center;
		width: var(--toggle-width);
		height: 2.6rem;
		border: 1px solid rgba(148, 163, 184, 0.28);
		border-left: 0;
		border-radius: 0 1rem 1rem 0;
		background: rgba(255, 255, 255, 0.98);
		color: #0f172a;
		padding: 0;
		font:
			700 1rem/1 Arial,
			sans-serif;
		box-shadow: 10px 8px 18px rgba(15, 23, 42, 0.16);
		backdrop-filter: blur(6px);
	}

	.sidebar-toggle:hover {
		background: rgba(255, 255, 255, 1);
		color: #0f172a;
	}

	.district-sidebar {
		--toggle-width: 1.7rem;
		position: fixed;
		top: 0;
		left: 0;
		z-index: 20;
		display: flex;
		flex-direction: column;
		width: min(22rem, 86vw);
		height: 100vh;
		padding: 4.5rem 0 1rem 1rem;
		background:
			linear-gradient(180deg, rgba(248, 250, 252, 0.98), rgba(241, 245, 249, 0.98)), #f8fafc;
		border-right: 1px solid transparent;
		box-shadow: none;
		transform: translateX(-100%);
		transition: transform 180ms ease;
		overflow: visible;
	}

	.district-sidebar.open {
		border-right-color: rgba(148, 163, 184, 0.35);
		box-shadow: 18px 0 40px rgba(15, 23, 42, 0.16);
		transform: translateX(0);
	}

	.sidebar-header {
		padding: 0 1rem 1rem 0.25rem;
		border-bottom: 1px solid rgba(148, 163, 184, 0.25);
	}

	.sidebar-header h2 {
		margin: 0;
		font:
			700 1.35rem/1.2 'Arial',
			sans-serif;
		color: #0f172a;
	}

	.sidebar-header p {
		margin: 0.35rem 0 0;
		font:
			500 0.85rem/1.3 'Arial',
			sans-serif;
		color: #475569;
	}

	.group-list {
		flex: 1;
		overflow: auto;
		padding-top: 0.75rem;
		padding-right: 1rem;
	}

	.district-group {
		border-bottom: 1px solid rgba(148, 163, 184, 0.2);
	}

	.group-summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		border: 0;
		background: transparent;
		padding: 0.9rem 0.25rem;
		cursor: pointer;
		font:
			600 0.98rem/1.3 'Arial',
			sans-serif;
		color: #0f172a;
		text-align: left;
	}

	.district-table {
		width: 100%;
		border-collapse: collapse;
		margin: 0.15rem 0 1rem;
	}

	.district-table th,
	.district-table td {
		padding: 0.55rem 0.25rem;
		text-align: left;
		border-bottom: 1px solid rgba(148, 163, 184, 0.18);
	}

	.district-table th {
		font:
			600 0.76rem/1.3 'Arial',
			sans-serif;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: #64748b;
	}

	.district-table tbody tr:last-child td {
		border-bottom: 0;
	}

	.district-table td {
		padding: 0;
	}

	.district-table button {
		display: block;
		width: 100%;
		border: 0;
		background: transparent;
		color: #0f172a;
		padding: 0.55rem 0.25rem;
		font:
			600 0.95rem/1.3 'Arial',
			sans-serif;
		cursor: pointer;
		text-align: left;
	}

	.district-table button:hover {
		color: #1d4ed8;
	}

	.district-table button.selected {
		color: #1d4ed8;
	}

	@media (min-width: 960px) {
		.district-sidebar {
			width: 20rem;
			padding-top: 1rem;
			box-shadow: none;
		}
	}
</style>
