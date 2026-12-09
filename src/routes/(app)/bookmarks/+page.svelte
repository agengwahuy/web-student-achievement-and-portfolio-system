<script lang="ts">
	import { useT } from '$lib/i18n/context';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const t = useT();
</script>

<main class="mx-auto max-w-5xl px-6 py-10">
	<h1 class="text-3xl font-bold text-zinc-950">{t('bookmark.heading')}</h1>
	<div class="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
		{#each data.rows as row (row.student.id)}
			<a href={`/portfolio/${row.student.nim}`} class="block px-5 py-4 hover:bg-zinc-50">
				<p class="font-bold text-zinc-950">{row.student.nama}</p>
				<p class="text-sm text-zinc-600">{row.student.nim} · {row.student.programStudi}</p>
			</a>
		{:else}
			<p class="px-5 py-10 text-zinc-600">{t('bookmark.empty')}</p>
		{/each}
	</div>
</main>
