<script lang="ts">
	import StatusBadge from '#lib/components/ui/StatusBadge.svelte';
	import { useT } from '#lib/i18n/context';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const counts = $derived(data.counts ?? { pending: 0, verified: 0, rejected: 0 });
	const t = useT();
</script>

<main class="min-h-[calc(100dvh-4rem)] bg-surface px-4 py-8 sm:px-6 sm:py-10">
	<div class="mx-auto max-w-5xl">
		<div class="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
			<div>
				<h1 class="text-3xl font-semibold text-ink">{t('dashboard.heading')}</h1>
			</div>
			{#if data.role !== 'admin'}
				<a href="/achievements/new" class="btn-primary">{t('dashboard.addAchievement')}</a>
			{/if}
		</div>
		{#if data.role === 'admin'}
			<section class="mt-8 grid gap-4 sm:grid-cols-2">
				<div class="border-l-4 border-brand-500 bg-paper p-5"><p class="text-sm text-muted">{t('dashboard.adminPending')}</p><strong class="text-4xl text-ink">{data.pending}</strong></div>
				<div class="border-l-4 border-line-strong bg-paper p-5"><p class="text-sm text-muted">{t('dashboard.totalStudents')}</p><strong class="text-4xl text-ink">{data.totalMahasiswa}</strong></div>
			</section>
		{:else}
			<section class="mt-8 grid gap-4 sm:grid-cols-3">
				<div class="border-l-4 border-pending-fg bg-paper p-5"><p class="text-sm text-muted">{t('dashboard.pending')}</p><strong class="text-4xl text-ink">{counts.pending}</strong></div>
				<div class="border-l-4 border-brand-500 bg-paper p-5"><p class="text-sm text-muted">{t('dashboard.verified')}</p><strong class="text-4xl text-ink">{counts.verified}</strong></div>
				<div class="border-l-4 border-rejected-fg bg-paper p-5"><p class="text-sm text-muted">{t('dashboard.rejected')}</p><strong class="text-4xl text-ink">{counts.rejected}</strong></div>
			</section>
			<section class="mt-8">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<h2 class="text-xl font-semibold text-ink">{t('dashboard.latest')}</h2>
					<a href="/achievements" class="text-sm font-semibold text-brand-600 hover:underline">{t('dashboard.viewAll')}</a>
				</div>
				<div class="mt-4 divide-y divide-line border-y border-line bg-paper">
					{#each data.recent as achievement (achievement.id)}
						<a href={`/achievements/${achievement.id}`} class="flex min-h-14 items-center justify-between gap-4 px-4 py-4 hover:bg-surface">
							<span class="font-semibold text-ink">{achievement.namaKegiatan}</span>
							<StatusBadge status={achievement.status} />
						</a>
					{:else}<p class="px-4 py-8 text-muted">{t('dashboard.empty')}</p>{/each}
				</div>
			</section>
		{/if}
	</div>
</main>
