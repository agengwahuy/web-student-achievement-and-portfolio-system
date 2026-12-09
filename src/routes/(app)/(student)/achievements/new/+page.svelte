<script lang="ts">
	import AchievementForm from '$lib/components/achievements/AchievementForm.svelte';
	import { useT } from '$lib/i18n/context';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	const t = useT();
</script>

<main class="min-h-[100dvh] bg-zinc-50 px-4 py-10">
	<section class="mx-auto max-w-2xl rounded-lg border border-zinc-200 bg-white p-6">
		<h1 class="text-3xl font-bold text-zinc-950">{t('form.newAchievement')}</h1>
		<AchievementForm
			categories={data.categories}
			errors={form?.errors}
			values={form?.values}
			submitLabel={t('form.submitAchievement')}
		/>
	</section>
</main>
