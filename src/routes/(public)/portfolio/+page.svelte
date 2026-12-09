<script lang="ts">
	import Pagination from '$lib/components/ui/Pagination.svelte';
	import { useT } from '$lib/i18n/context';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const t = useT();
	let previousHref = $derived(
		`/portfolio?${new URLSearchParams({ q: data.q, page: String(data.page - 1) })}`
	);
	let nextHref = $derived(
		`/portfolio?${new URLSearchParams({ q: data.q, page: String(data.page + 1) })}`
	);
</script>

<svelte:head>
	<title>{t('portfolio.directoryTitle')}</title>
</svelte:head>

<section class="mx-auto max-w-6xl px-6 py-12">
	<header>
		<p class="text-sm font-bold uppercase tracking-widest text-emerald-800">{t('nav.explore')}</p>
		<h1 class="mt-2 text-3xl font-bold text-zinc-950">{t('portfolio.directory')}</h1>
		<p class="mt-2 text-zinc-600">{t('portfolio.description')}</p>
	</header>

	<form method="GET" class="mt-7 flex flex-wrap gap-3">
		<label class="sr-only" for="portfolio-search">{t('portfolio.searchHint')}</label>
		<input
			id="portfolio-search"
			name="q"
			value={data.q}
			placeholder={t('portfolio.searchPlaceholder')}
			class="min-w-0 flex-1 rounded-md border border-zinc-300 px-3 py-2.5"
		/>
		<button class="btn-primary">{t('portfolio.search')}</button>
	</form>

	<p class="mt-5 text-sm text-zinc-600">{t('portfolio.found', { count: data.total })}</p>
	<div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each data.rows as student (student.id)}
			<a
				href={`/portfolio/${student.nim}`}
				class="flex gap-4 rounded-lg border border-zinc-200 bg-white p-5 transition hover:border-emerald-700"
			>
				<div class="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-zinc-100 text-xs text-zinc-500">
					{#if student.fotoPath}
						<img
							src={`/files/photos/${student.id}`}
							alt=""
							class="h-full w-full object-cover"
						/>
					{:else}
						{t('portfolio.photo')}
					{/if}
				</div>
				<div class="min-w-0">
					<h2 class="truncate font-bold text-zinc-950">{student.nama}</h2>
					<p class="mt-1 text-sm text-zinc-600">{student.programStudi}</p>
					{#if student.headline}
						<p class="mt-2 line-clamp-2 text-sm text-zinc-700">{student.headline}</p>
					{/if}
					<p class="mt-2 text-xs text-zinc-500">{t('portfolio.verifiedAchievements', { count: student.achievementCount })}</p>
				</div>
			</a>
		{:else}
			<p class="rounded-lg border border-zinc-200 bg-white p-6 text-zinc-600">
				{t('portfolio.noMatch')}
			</p>
		{/each}
	</div>

	<Pagination
		page={data.page}
		pageCount={data.pageCount}
		{previousHref}
		{nextHref}
	/>
</section>
