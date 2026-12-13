<script lang="ts">
	import { useT } from '#lib/i18n/context';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const t = useT();
</script>

<section class="mx-auto max-w-6xl px-6 py-12">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<h1 class="text-3xl font-semibold text-ink">{t('notification.heading')}</h1>
		<form method="POST" action="?/readAll">
			<button class="btn-secondary">{t('notification.markAllRead')}</button>
		</form>
	</div>
	<div class="surface-panel mt-6 divide-y divide-line">
		{#each data.rows as notification (notification.id)}
			<form method="POST" action="?/read" class="flex items-center gap-4 px-5 py-4">
				<input type="hidden" name="id" value={notification.id} />
				<div class="flex-1">
					<p class="font-semibold text-ink">
						{notification.type === 'achievement_verified' ? t('notification.achievementVerified') : t('notification.achievementRejected')}:
						{notification.params.title}
					</p>
					{#if notification.params.note}<p class="mt-1 text-sm text-muted">{notification.params.note}</p>{/if}
				</div>
				{#if !notification.readAt}<span class="text-xs font-bold text-brand-700">{t('notification.unread')}</span>{/if}
				<button class="text-sm font-semibold text-brand-700">{t('notification.open')}</button>
			</form>
		{:else}
			<p class="px-5 py-10 text-muted">{t('notification.empty')}</p>
		{/each}
	</div>
</section>
