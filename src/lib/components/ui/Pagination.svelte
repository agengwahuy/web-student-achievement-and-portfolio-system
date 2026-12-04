<script lang="ts">
	let {
		page,
		pageCount,
		previousHref,
		nextHref
	}: {
		page: number;
		pageCount: number;
		previousHref: string;
		nextHref: string;
	} = $props();
</script>

<nav class="mt-5 flex items-center justify-between gap-3 text-sm" aria-label="Navigasi halaman">
	{#if page > 1}
		<a href={previousHref} class="rounded-md border border-zinc-300 px-3 py-2">Sebelumnya</a>
	{:else}
		<span></span>
	{/if}
	<span class="text-zinc-600">Halaman {page} dari {pageCount}</span>
	{#if page < pageCount}
		<a href={nextHref} class="rounded-md border border-zinc-300 px-3 py-2">Berikutnya</a>
	{:else}
		<span></span>
	{/if}
</nav>
