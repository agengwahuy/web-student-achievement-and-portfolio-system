<script lang="ts">
	import { useT } from '#lib/i18n/context';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const t = useT();
</script>

<section class="mx-auto max-w-6xl px-6 py-12">
	<h1 class="text-3xl font-semibold text-ink">{t('bookmark.heading')}</h1>
	<div class="surface-panel mt-6 divide-y divide-line">
		{#each data.rows as row (row.student.id)}
			<a
				href={`/portfolio/${row.student.nim}`}
				class="block px-5 py-4 transition hover:bg-surface"
			>
				<p class="font-semibold text-ink">{row.student.nama}</p>
				<p class="text-sm text-muted">{row.student.nim} - {row.student.programStudi}</p>
			</a>
		{:else}
			<p class="px-5 py-10 text-muted">{t('bookmark.empty')}</p>
		{/each}
	</div>
</section>
