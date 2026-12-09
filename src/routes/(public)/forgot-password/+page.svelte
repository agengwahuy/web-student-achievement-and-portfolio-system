<script lang="ts">
	import type { ActionData } from './$types';
	let { form }: { form: ActionData } = $props();
</script>

<main class="mx-auto max-w-md px-6 py-12">
	<h1 class="text-3xl font-bold text-zinc-950">Lupa password</h1>
	<form method="POST" class="mt-6 grid gap-3">
		<label for="email" class="grid gap-2 text-sm font-semibold">Email
			<input id="email" name="email" type="email" required class="rounded-md border border-zinc-300 px-3 py-2" />
		</label>
		<button class="rounded-md bg-emerald-800 px-4 py-3 font-semibold text-white">Kirim tautan reset</button>
	</form>
	{#if form?.resetMessage}<p class="mt-4 text-sm text-zinc-700">{form.resetMessage}</p>{/if}
</main>
