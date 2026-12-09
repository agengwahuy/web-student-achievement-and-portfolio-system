<script lang="ts">
	import { useT } from '$lib/i18n/context';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const t = useT();
</script>

<svelte:head>
	<title>{t('home.documentTitle')}</title>
</svelte:head>

<main class="mx-auto grid min-h-[100dvh] max-w-6xl items-center gap-14 px-6 py-16 lg:grid-cols-2 lg:gap-20">
	<section class="text-left">
		<h1 class="font-display text-5xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">
			{t('home.title')}
		</h1>

		<p class="mt-6 max-w-md text-lg leading-relaxed text-muted">
			{t('home.description')}
		</p>

		<a href={data.user ? '/dashboard' : '/login'} class="btn-primary mt-8">
			{data.user ? t('home.goDashboard') : t('auth.signIn')}
		</a>
		<a href="/portfolio" class="ml-4 mt-8 inline-flex font-semibold text-emerald-800">
			{t('home.explorePortfolio')}
		</a>
	</section>
</main>