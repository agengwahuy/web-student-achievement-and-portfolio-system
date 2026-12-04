<script lang="ts">
	import Pagination from '$lib/components/ui/Pagination.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let previousHref = $derived(
		`/portfolio?${new URLSearchParams({ q: data.q, page: String(data.page - 1) })}`
	);
	let nextHref = $derived(
		`/portfolio?${new URLSearchParams({ q: data.q, page: String(data.page + 1) })}`
	);
</script>

<svelte:head>
	<title>Direktori Portofolio · Student Achievement</title>
</svelte:head>

<section class="mx-auto max-w-6xl px-6 py-12">
	<header>
		<p class="text-sm font-bold uppercase tracking-widest text-emerald-800">Portofolio</p>
		<h1 class="mt-2 text-3xl font-bold text-zinc-950">Direktori mahasiswa</h1>
		<p class="mt-2 text-zinc-600">Temukan portofolio mahasiswa yang dibagikan secara publik.</p>
	</header>

	<form method="GET" class="mt-7 flex flex-wrap gap-3">
		<label class="sr-only" for="portfolio-search">Cari nama, NIM, atau program studi</label>
		<input
			id="portfolio-search"
			name="q"
			value={data.q}
			placeholder="Nama, NIM, atau program studi"
			class="min-w-0 flex-1 rounded-md border border-zinc-300 px-3 py-2.5"
		/>
		<button class="btn-primary">Cari</button>
	</form>

	<p class="mt-5 text-sm text-zinc-600">{data.total} portofolio ditemukan</p>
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
						Foto
					{/if}
				</div>
				<div class="min-w-0">
					<h2 class="truncate font-bold text-zinc-950">{student.nama}</h2>
					<p class="mt-1 text-sm text-zinc-600">{student.programStudi}</p>
					{#if student.headline}
						<p class="mt-2 line-clamp-2 text-sm text-zinc-700">{student.headline}</p>
					{/if}
					<p class="mt-2 text-xs text-zinc-500">{student.achievementCount} prestasi terverifikasi</p>
				</div>
			</a>
		{:else}
			<p class="rounded-lg border border-zinc-200 bg-white p-6 text-zinc-600">
				Tidak ada portofolio yang cocok dengan pencarian ini.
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
