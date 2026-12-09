<script lang="ts">
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<main class="mx-auto max-w-md px-6 py-12">
	<h1 class="text-3xl font-bold text-zinc-950">Reset password</h1>
	{#if !data.valid}
		<p class="mt-6 text-red-700">Tautan tidak valid atau sudah kedaluwarsa.</p>
		<a href="/forgot-password" class="mt-4 inline-block font-semibold text-emerald-800">Minta tautan baru</a>
	{:else}
		<form method="POST" class="mt-6 grid gap-3">
			<label for="password" class="grid gap-2 text-sm font-semibold">Password baru
				<input id="password" name="password" type="password" minlength="8" required class="rounded-md border border-zinc-300 px-3 py-2" />
			</label>
			<label for="confirm" class="grid gap-2 text-sm font-semibold">Konfirmasi password
				<input id="confirm" name="confirm" type="password" minlength="8" required class="rounded-md border border-zinc-300 px-3 py-2" />
			</label>
			<button class="rounded-md bg-emerald-800 px-4 py-3 font-semibold text-white">Simpan password</button>
		</form>
		{#if form?.resetError}<p class="mt-4 text-sm text-red-700">{form.resetError}</p>{/if}
	{/if}
</main>
