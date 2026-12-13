<script lang="ts">
	import { enhance } from '$app/forms';
	import { useT } from '#lib/i18n/context';
	import type { ActionData } from './$types';
	let { form }: { form: ActionData } = $props();
	const t = useT();
</script>

<main class="min-h-[calc(100dvh-4rem)] bg-surface px-4 py-12">
	<section class="surface-panel mx-auto max-w-xl p-6 sm:p-8">
		<h1 class="text-3xl font-semibold text-ink">{t('auth.registerHeading')}</h1>
		<form method="POST" use:enhance class="mt-8 grid gap-5">
			<label class="grid gap-2 text-sm font-semibold text-ink">{t('auth.name')}
				<input name="nama" value={form?.values && 'nama' in form.values ? form.values.nama : ''} class="form-control" />
				<span class="text-sm font-normal text-rejected-fg">{form?.errors && 'nama' in form.errors ? form.errors.nama?.[0] ?? '' : ''}</span>
			</label>
			<label class="grid gap-2 text-sm font-semibold text-ink">{t('profile.nim')}
				<input name="nim" inputmode="numeric" value={form?.values && 'nim' in form.values ? form.values.nim : ''} class="form-control" />
				<span class="text-sm font-normal text-rejected-fg">{form?.errors && 'nim' in form.errors ? form.errors.nim?.[0] ?? '' : ''}</span>
			</label>
			<div class="grid gap-5 sm:grid-cols-2">
				<label class="grid gap-2 text-sm font-semibold text-ink">{t('auth.studyProgram')}
					<input name="programStudi" value={form?.values && 'programStudi' in form.values ? form.values.programStudi : ''} class="form-control" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-ink">{t('auth.faculty')}
					<input name="fakultas" value={form?.values && 'fakultas' in form.values ? form.values.fakultas : ''} class="form-control" />
				</label>
			</div>
			<label class="grid gap-2 text-sm font-semibold text-ink">{t('auth.email')}
				<input name="email" type="email" value={form?.values && 'email' in form.values ? form.values.email : ''} class="form-control" />
				<span class="text-sm font-normal text-rejected-fg">{form?.errors && 'email' in form.errors ? form.errors.email?.[0] ?? '' : ''}</span>
			</label>
			<label class="grid gap-2 text-sm font-semibold text-ink">{t('auth.password')}
				<input name="password" type="password" class="form-control" />
				<span class="text-sm font-normal text-rejected-fg">{form?.errors && 'password' in form.errors ? form.errors.password?.[0] ?? '' : ''}</span>
			</label>
			<button class="btn-primary">{t('auth.signUp')}</button>
			<a href="/login" class="text-sm font-semibold text-brand-600">{t('auth.hasAccount')}</a>
		</form>
	</section>
</main>
