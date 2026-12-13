<script lang="ts">
	import { useT } from '#lib/i18n/context';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const t = useT();
</script>

<svelte:head>
	<title>{t('home.documentTitle')}</title>
</svelte:head>

<main
	class="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[7fr_5fr] lg:gap-20 lg:py-16"
>
	<section class="text-left">
		<h1
			class="max-w-[16ch] font-display text-[clamp(2.5rem,5vw,3.5rem)] leading-[1.1] font-semibold tracking-[-0.02em] text-ink"
		>
			{t('home.title')}
		</h1>

		<p class="mt-6 max-w-[65ch] text-lg leading-relaxed text-muted">
			{t('home.description')}
		</p>

		<div class="mt-8 flex flex-wrap items-center gap-4">
			<a href={data.user ? '/dashboard' : '/login'} class="btn-primary">
				{data.user ? t('home.goDashboard') : t('auth.signIn')}
			</a>
			<a href="/portfolio" class="btn-secondary">
				{t('home.explorePortfolio')}
			</a>
		</div>
	</section>

	<aside class="surface-panel bg-surface p-6 sm:p-8" aria-label="Contoh portofolio">
		<div class="flex items-center gap-4">
			<div
				class="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-brand-100 text-xl font-semibold text-brand-700"
				aria-hidden="true"
			>
				NP
			</div>
			<div>
				<div class="flex items-center gap-2">
					<h2 class="text-xl font-semibold text-ink">{t('home.sampleName')}</h2>
					<span
						class="grid h-5 w-5 place-items-center rounded-full bg-brand-500 text-xs text-white"
						title={t('status.verified')}
						aria-label={t('status.verified')}
					>
						✓
					</span>
				</div>
				<p class="mt-1 text-sm text-muted">{t('home.sampleProgram')}</p>
			</div>
		</div>

		<div class="mt-8 border-t border-line pt-6">
			<p class="text-sm font-semibold text-ink">{t('portfolio.verifiedAchievements', { count: 2 })}</p>
			<ul class="mt-4 grid gap-4">
				<li class="border-l-2 border-brand-500 pl-4">
					<p class="font-semibold text-ink">{t('home.sampleAchievementOne')}</p>
					<p class="mt-1 text-sm text-muted">{t('status.verified')}</p>
				</li>
				<li class="border-l-2 border-brand-500 pl-4">
					<p class="font-semibold text-ink">{t('home.sampleAchievementTwo')}</p>
					<p class="mt-1 text-sm text-muted">{t('status.verified')}</p>
				</li>
			</ul>
		</div>
	</aside>
</main>