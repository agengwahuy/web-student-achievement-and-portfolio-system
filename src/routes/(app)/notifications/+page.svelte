<script lang="ts">
	import { useT } from '$lib/i18n/context';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const t = useT();
</script>

<main class="mx-auto max-w-4xl px-6 py-10">
	<div class="flex items-center justify-between">
		<h1 class="text-3xl font-bold text-zinc-950">{t('notification.heading')}</h1>
		<form method="POST" action="?/readAll">
			<button class="rounded-md border border-zinc-300 px-3 py-2 text-sm font-semibold">{t('notification.markAllRead')}</button>
		</form>
	</div>
	<div class="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
		{#each data.rows as notification (notification.id)}
			<form method="POST" action="?/read" class="flex items-center gap-4 px-5 py-4">
				<input type="hidden" name="id" value={notification.id} />
				<div class="flex-1">
					<p class="font-semibold text-zinc-950">
						{notification.type === 'achievement_verified' ? t('notification.achievementVerified') : t('notification.achievementRejected')}:
						{notification.params.title}
					</p>
					{#if notification.params.note}<p class="mt-1 text-sm text-zinc-600">{notification.params.note}</p>{/if}
				</div>
				{#if !notification.readAt}<span class="text-xs font-bold text-emerald-800">{t('notification.unread')}</span>{/if}
				<button class="text-sm font-semibold text-emerald-800">{t('notification.open')}</button>
			</form>
		{:else}
			<p class="px-5 py-10 text-zinc-600">{t('notification.empty')}</p>
		{/each}
	</div>
</main>
