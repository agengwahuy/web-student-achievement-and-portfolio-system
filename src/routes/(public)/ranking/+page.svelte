<script lang="ts">
	import { useT } from '#lib/i18n/context';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const t = useT();
</script>

<section class="mx-auto max-w-6xl px-6 py-12">
	<h1 class="text-3xl font-semibold text-ink">{t('ranking.heading')}</h1>
	<div class="surface-panel mt-6 divide-y divide-line">
		{#each data.rows as row (row.id)}
			<a
				href={`/portfolio/${row.nim}`}
				class="flex min-h-14 items-center gap-4 px-5 py-4 transition hover:bg-surface"
			>
				<span class="w-8 text-lg font-semibold text-brand-700">{row.position}</span>
				<div>
					<p class="font-semibold text-ink">{row.name}</p>
					<p class="text-sm text-muted">{row.nim} - {row.studyProgram}</p>
				</div>
				<span class="ml-auto text-sm font-semibold text-ink">{t('ranking.achievementCount', { count: row.verifiedCount })}</span>
			</a>
		{:else}
			<p class="px-5 py-10 text-muted">{t('ranking.empty')}</p>
		{/each}
	</div>
</section>
