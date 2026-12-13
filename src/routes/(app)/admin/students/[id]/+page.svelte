<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<main class="min-h-[100dvh] bg-zinc-50 px-4 py-10">
	<article class="mx-auto max-w-4xl">
		<div class="rounded-lg border border-zinc-200 bg-white p-6">
			<h1 class="text-3xl font-bold text-zinc-950">{data.student.nama}</h1>
			<p class="mt-2 text-zinc-600">{data.student.programStudi} - {data.student.fakultas}</p>
			<form method="POST" action="?/updateNim" use:enhance class="mt-5 flex max-w-md items-end gap-3">
				<label class="grid flex-1 gap-2 text-sm font-semibold text-zinc-800">NIM
					<input name="nim" value={data.student.nim} inputmode="numeric" class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<button class="h-10 rounded-md bg-emerald-800 px-4 text-sm font-semibold text-white">Simpan NIM</button>
			</form>
			{#if form?.nimError}<p class="mt-3 text-sm font-semibold text-red-700">{form.nimError}</p>{/if}
			<form
				method="POST"
				action="?/deleteStudent"
				onsubmit={(event) => {
					if (!confirm('Hapus akun dan seluruh data mahasiswa ini?')) event.preventDefault();
				}}
				class="mt-6 border-t border-zinc-200 pt-5"
			>
				<button class="rounded-md border border-red-300 px-4 py-2 text-sm font-semibold text-red-700">
					Hapus mahasiswa
				</button>
			</form>
		</div>
		<section class="mt-6">
			<h2 class="text-xl font-bold text-zinc-950">Prestasi mahasiswa</h2>
			<div class="mt-3 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
				{#each data.achievements as achievement}<a href={`/admin/verification/${achievement.id}`} class="block px-5 py-4"><p class="font-semibold text-zinc-950">{achievement.namaKegiatan}</p><p class="mt-1 text-sm text-zinc-600">{achievement.status}</p></a>{:else}<p class="px-5 py-8 text-zinc-600">Belum ada prestasi.</p>{/each}
			</div>
		</section>
	</article>
</main>
