<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';
	let { form }: { form: ActionData } = $props();
</script>

<main class="flex min-h-[100dvh] items-center bg-zinc-50 px-4 py-10">
	<section class="mx-auto w-full max-w-md rounded-lg border border-zinc-200 bg-white p-6 sm:p-8">
		<h1 class="text-3xl font-bold text-zinc-950">Masuk</h1>
		<p class="mt-2 text-zinc-600">Gunakan akun mahasiswa atau administrator.</p>
		<form method="POST" use:enhance class="mt-8 grid gap-5">
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">Email
				<input name="email" type="email" value={form?.values?.email ?? ''} class="rounded-md border border-zinc-300 px-3 py-2.5" required />
			</label>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">Password
				<input name="password" type="password" class="rounded-md border border-zinc-300 px-3 py-2.5" required />
			</label>
			{#if form?.error}<p class="text-sm font-semibold text-red-700">{form.error}</p>{/if}
			<button class="rounded-md bg-emerald-800 px-5 py-3 font-semibold text-white active:scale-[0.98]">Masuk</button>
			<a href="/register" class="text-sm font-semibold text-emerald-800">Belum punya akun? Daftar</a>
		</form>
	</section>
</main>