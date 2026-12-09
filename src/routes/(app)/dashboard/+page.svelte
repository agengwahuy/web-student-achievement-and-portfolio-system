<script lang="ts">
	import { useT } from '$lib/i18n/context';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const counts = $derived(data.counts ?? { pending: 0, verified: 0, rejected: 0 });
	const t = useT();
</script>

<main class="min-h-[100dvh] bg-zinc-50 px-4 py-8 sm:py-10">
	<div class="mx-auto max-w-5xl">
		<div class="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-5">
			<div>
				<p class="text-sm font-semibold text-emerald-800">{t('nav.dashboard')}</p>
				<h1 class="mt-1 text-3xl font-bold text-zinc-950">{t('dashboard.heading')}</h1>
			</div>
			{#if data.role !== 'admin'}
				<a href="/achievements/new" class="rounded-md bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900">{t('dashboard.addAchievement')}</a>
			{/if}
		</div>
		{#if data.role === 'admin'}
			<section class="mt-8 grid gap-4 sm:grid-cols-2">
				<div class="border-l-4 border-emerald-700 bg-white p-5"><p class="text-sm text-zinc-600">{t('dashboard.adminPending')}</p><strong class="text-4xl text-zinc-950">{data.pending}</strong></div>
				<div class="border-l-4 border-zinc-700 bg-white p-5"><p class="text-sm text-zinc-600">{t('dashboard.totalStudents')}</p><strong class="text-4xl text-zinc-950">{data.totalMahasiswa}</strong></div>
			</section>
		{:else}
			<section class="mt-8 grid gap-4 sm:grid-cols-3">
				<div class="border-l-4 border-amber-500 bg-white p-5"><p class="text-sm text-zinc-600">{t('dashboard.pending')}</p><strong class="text-4xl text-zinc-950">{counts.pending}</strong></div>
				<div class="border-l-4 border-emerald-700 bg-white p-5"><p class="text-sm text-zinc-600">{t('dashboard.verified')}</p><strong class="text-4xl text-zinc-950">{counts.verified}</strong></div>
				<div class="border-l-4 border-red-600 bg-white p-5"><p class="text-sm text-zinc-600">{t('dashboard.rejected')}</p><strong class="text-4xl text-zinc-950">{counts.rejected}</strong></div>
			</section>
			<section class="mt-8">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<h2 class="text-xl font-bold text-zinc-950">{t('dashboard.latest')}</h2>
					<a href="/achievements" class="text-sm font-semibold text-emerald-800 hover:underline">{t('dashboard.viewAll')}</a>
				</div>
				<div class="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
					{#each data.recent as achievement (achievement.id)}
						<a href={`/achievements/${achievement.id}`} class="flex items-center justify-between gap-4 px-4 py-4 hover:bg-zinc-50">
							<span class="font-semibold text-zinc-900">{achievement.namaKegiatan}</span>
							<span class="shrink-0 text-sm text-zinc-600">{t(achievement.status === 'verified' ? 'status.verified' : achievement.status === 'rejected' ? 'status.rejected' : 'status.pending')}</span>
						</a>
					{:else}<p class="px-4 py-8 text-zinc-600">{t('dashboard.empty')}</p>{/each}
				</div>
			</section>
		{/if}
	</div>
</main>
