<script lang="ts">
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<main class="mx-auto max-w-5xl px-6 py-10">
	<h1 class="text-3xl font-bold text-zinc-950">Pengguna staf</h1>
	<form method="POST" action="?/invite" class="mt-6 grid gap-3 rounded-md border border-zinc-200 bg-white p-5 md:grid-cols-3">
		<label class="grid gap-2 text-sm font-semibold">Email
			<input name="email" type="email" required class="rounded-md border border-zinc-300 px-3 py-2" />
		</label>
		<label class="grid gap-2 text-sm font-semibold">Peran
			<select name="role" class="rounded-md border border-zinc-300 px-3 py-2">
				<option value="verifier">Verifikator</option>
				<option value="admin">Admin</option>
			</select>
		</label>
		<button class="self-end rounded-md bg-emerald-800 px-4 py-2.5 font-semibold text-white">Kirim undangan</button>
	</form>
	{#if form?.userError}<p class="mt-3 text-sm text-red-700">{form.userError}</p>{/if}
	{#if form?.userSuccess}<p class="mt-3 text-sm font-semibold text-emerald-800">Undangan dibuat.</p>{/if}
	<div class="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
		{#each data.rows as user (user.id)}
			<div class="flex items-center gap-4 px-5 py-4">
				<p class="flex-1 font-semibold text-zinc-950">{user.email}</p>
				<p class="text-sm text-zinc-600">{user.role}</p>
				<p class="text-sm text-zinc-600">{user.isActive ? 'Aktif' : 'Nonaktif'}</p>
			</div>
		{/each}
	</div>
</main>
