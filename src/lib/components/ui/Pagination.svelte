<script lang="ts">
	import { useT } from '#lib/i18n/context';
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
	const t = useT();
</script>

<nav class="mt-5 flex items-center justify-between gap-3 text-sm" aria-label={t('pagination.navigation')}>
	{#if page > 1}
		<a href={previousHref} class="btn-secondary">{t('pagination.previous')}</a>
	{:else}
		<span></span>
	{/if}
	<span class="text-muted">{t('pagination.page', { page, count: pageCount })}</span>
	{#if page < pageCount}
		<a href={nextHref} class="btn-secondary">{t('pagination.next')}</a>
	{:else}
		<span></span>
	{/if}
</nav>
