<script lang="ts">
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<main class="mx-auto max-w-5xl px-6 py-10">
	<h1 class="text-3xl font-bold text-zinc-950">Pengguna</h1>
	<form
		method="POST"
		action="?/assignRole"
		class="mt-6 grid gap-3 rounded-md border border-zinc-200 bg-white p-5 md:grid-cols-3"
	>
		<label class="grid gap-2 text-sm font-semibold">Email
			<input name="email" type="email" required class="rounded-md border border-zinc-300 px-3 py-2" />
			<span class="text-xs font-normal text-zinc-600">
				Harus merupakan email akun yang sudah terdaftar.
			</span>
		</label>
		<label class="grid gap-2 text-sm font-semibold">Peran
			<select name="role" class="rounded-md border border-zinc-300 px-3 py-2">
				<option value="verifier">Verifikator</option>
				<option value="admin">Admin</option>
			</select>
		</label>
		<button class="self-end rounded-md bg-emerald-800 px-4 py-2.5 font-semibold text-white">
			Tetapkan peran
		</button>
	</form>
	{#if form?.userError}<p class="mt-3 text-sm text-red-700">{form.userError}</p>{/if}
	{#if form?.userSuccess}<p class="mt-3 text-sm font-semibold text-emerald-800">{form.userSuccess}</p>{/if}
	<div class="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
		{#each data.rows as user (user.id)}
			<div class="grid gap-4 px-5 py-4 md:grid-cols-[1fr_auto_auto] md:items-center">
				<div>
					<p class="font-semibold text-zinc-950">{user.email}</p>
					<p class="mt-1 text-sm text-zinc-600">
						{user.role === 'verifier' ? 'Verifikator' : user.role === 'admin' ? 'Admin' : 'Mahasiswa'}
						· {user.isActive ? 'Aktif' : 'Nonaktif'}
					</p>
					{#if user.deleteAt}
						<p class="mt-1 text-xs text-amber-700">
							Akun akan dihapus pada {new Date(user.deleteAt).toLocaleString('id-ID')}
						</p>
					{/if}
				</div>
				{#if !user.isSelf && user.role !== 'student'}
					<form method="POST" action="?/changeRole" class="flex items-center gap-2">
						<input type="hidden" name="userId" value={user.id} />
						<label class="sr-only" for={`role-${user.id}`}>Peran {user.email}</label>
						<select
							id={`role-${user.id}`}
							name="role"
							class="rounded-md border border-zinc-300 px-2 py-2 text-sm"
						>
							<option value="verifier" selected={user.role === 'verifier'}>Verifikator</option>
							<option value="admin" selected={user.role === 'admin'}>Admin</option>
						</select>
						<button class="rounded-md border border-zinc-300 px-3 py-2 text-sm font-semibold">
							Ubah peran
						</button>
					</form>
				{/if}
				<div class="flex flex-wrap gap-2">
					{#if !user.isSelf}
						<form method="POST" action="?/setActive">
							<input type="hidden" name="userId" value={user.id} />
							<input type="hidden" name="active" value={user.isActive ? 'false' : 'true'} />
							<button
								class="rounded-md border border-zinc-300 px-3 py-2 text-sm font-semibold"
							>
								{user.isActive ? 'Nonaktifkan' : 'Aktifkan'}
							</button>
						</form>
					{/if}
					{#if user.canResendInvite}
						<form method="POST" action="?/resendInvite">
							<input type="hidden" name="userId" value={user.id} />
							<button
								class="rounded-md border border-zinc-300 px-3 py-2 text-sm font-semibold"
							>
								Kirim ulang undangan
							</button>
						</form>
					{/if}
				</div>
			</div>
		{:else}
			<p class="px-5 py-8 text-sm text-zinc-600">Belum ada pengguna.</p>
		{/each}
	</div>
</main>
