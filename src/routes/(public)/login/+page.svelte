<script lang="ts">
	import { enhance } from '$app/forms';
	import { useT } from '#lib/i18n/context';
	import type { ActionData } from './$types';
	let { form }: { form: ActionData } = $props();
	const t = useT();
</script>

<main class="flex min-h-[calc(100dvh-4rem)] items-center bg-surface px-4 py-10">
	<section class="surface-panel mx-auto w-full max-w-md p-6 sm:p-8">
		<h1 class="text-3xl font-semibold text-ink">{t('auth.signIn')}</h1>
		<p class="mt-2 text-muted">{t('auth.loginDescription')}</p>
		<form method="POST" use:enhance class="mt-8 grid gap-5">
			<label class="grid gap-2 text-sm font-semibold text-ink">{t('auth.email')}
				<input name="email" type="email" value={form?.values?.email ?? ''} class="form-control" required />
			</label>
			<label class="grid gap-2 text-sm font-semibold text-ink">{t('auth.password')}
				<input name="password" type="password" class="form-control" required />
			</label>
			{#if form?.error}<p class="text-sm font-semibold text-rejected-fg">{form.error}</p>{/if}
			<button class="btn-primary">{t('auth.signIn')}</button>
			<a href="/register" class="text-sm font-semibold text-brand-600">{t('auth.noAccount')}</a>
			<a href="/forgot-password" class="text-sm font-semibold text-ink">{t('auth.forgotPassword')}</a>
		</form>
	</section>
</main>