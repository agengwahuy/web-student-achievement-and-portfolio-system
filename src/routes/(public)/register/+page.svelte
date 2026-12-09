<script lang="ts">
	import { enhance } from '$app/forms';
	import { useT } from '$lib/i18n/context';
	import type { ActionData } from './$types';
	let { form }: { form: ActionData } = $props();
	const t = useT();
</script>

<main class="min-h-[100dvh] bg-zinc-50 px-4 py-12">
	<section class="mx-auto max-w-xl rounded-lg border border-zinc-200 bg-white p-6 sm:p-8">
		<h1 class="text-3xl font-bold text-zinc-950">{t('auth.registerHeading')}</h1>
		<form method="POST" use:enhance class="mt-8 grid gap-5">
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('auth.name')}
				<input name="nama" value={form?.values && 'nama' in form.values ? form.values.nama : ''} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				<span class="text-sm font-normal text-red-700">{form?.errors && 'nama' in form.errors ? form.errors.nama?.[0] ?? '' : ''}</span>
			</label>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.nim')}
				<input name="nim" inputmode="numeric" value={form?.values && 'nim' in form.values ? form.values.nim : ''} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				<span class="text-sm font-normal text-red-700">{form?.errors && 'nim' in form.errors ? form.errors.nim?.[0] ?? '' : ''}</span>
			</label>
			<div class="grid gap-5 sm:grid-cols-2">
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('auth.studyProgram')}
					<input name="programStudi" value={form?.values && 'programStudi' in form.values ? form.values.programStudi : ''} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('auth.faculty')}
					<input name="fakultas" value={form?.values && 'fakultas' in form.values ? form.values.fakultas : ''} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
			</div>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('auth.email')}
				<input name="email" type="email" value={form?.values && 'email' in form.values ? form.values.email : ''} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				<span class="text-sm font-normal text-red-700">{form?.errors && 'email' in form.errors ? form.errors.email?.[0] ?? '' : ''}</span>
			</label>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('auth.password')}
				<input name="password" type="password" class="rounded-md border border-zinc-300 px-3 py-2.5" />
				<span class="text-sm font-normal text-red-700">{form?.errors && 'password' in form.errors ? form.errors.password?.[0] ?? '' : ''}</span>
			</label>
			<button class="rounded-md bg-emerald-800 px-5 py-3 font-semibold text-white active:scale-[0.98]">{t('auth.signUp')}</button>
			<a href="/login" class="text-sm font-semibold text-emerald-800">{t('auth.hasAccount')}</a>
		</form>
	</section>
</main>
