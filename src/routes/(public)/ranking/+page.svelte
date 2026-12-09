<script lang="ts">
	import { useT } from '$lib/i18n/context';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const t = useT();
</script>

<main class="mx-auto max-w-5xl px-6 py-10">
	<h1 class="text-3xl font-bold text-zinc-950">{t('ranking.heading')}</h1>
	<div class="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
		{#each data.rows as row (row.id)}
			<a href={`/portfolio/${row.nim}`} class="flex items-center gap-4 px-5 py-4 hover:bg-zinc-50">
				<span class="w-8 text-lg font-bold text-emerald-800">{row.position}</span>
				<div>
					<p class="font-bold text-zinc-950">{row.name}</p>
					<p class="text-sm text-zinc-600">{row.nim} · {row.studyProgram}</p>
				</div>
				<span class="ml-auto text-sm font-semibold text-zinc-700">{t('ranking.achievementCount', { count: row.verifiedCount })}</span>
			</a>
		{:else}
			<p class="px-5 py-10 text-zinc-600">{t('ranking.empty')}</p>
		{/each}
	</div>
</main>
