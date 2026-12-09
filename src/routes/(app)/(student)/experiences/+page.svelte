<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<main class="min-h-[100dvh] bg-zinc-50 px-4 py-10">
	<div class="mx-auto max-w-5xl">
		<h1 class="text-3xl font-bold text-zinc-950">Pengalaman</h1>
		<form method="POST" action="?/create" use:enhance enctype="multipart/form-data" class="mt-6 grid gap-4 rounded-lg border border-zinc-200 bg-white p-6 sm:grid-cols-2">
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">Jenis
				<select name="tipe" class="rounded-md border border-zinc-300 px-3 py-2.5"><option value="organization">Organisasi</option><option value="training">Pelatihan</option><option value="seminar">Seminar</option><option value="other">Kegiatan lain</option></select>
			</label>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">Nama
				<input name="nama" class="rounded-md border border-zinc-300 px-3 py-2.5" />
			</label>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">Peran
				<input name="peran" class="rounded-md border border-zinc-300 px-3 py-2.5" />
			</label>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">Institusi
				<input name="institusi" class="rounded-md border border-zinc-300 px-3 py-2.5" />
			</label>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">Tanggal mulai
				<input name="tanggalMulai" type="date" class="rounded-md border border-zinc-300 px-3 py-2.5" />
			</label>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">Tanggal selesai
				<input name="tanggalSelesai" type="date" class="rounded-md border border-zinc-300 px-3 py-2.5" />
			</label>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">Sertifikat (opsional)
				<input name="certificate" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" class="rounded-md border border-zinc-300 px-3 py-2.5" />
			</label>
			{#if form?.experienceError}<p class="sm:col-span-2 text-sm font-semibold text-red-700">{form.experienceError}</p>{/if}
			<button class="w-fit rounded-md bg-emerald-800 px-5 py-3 font-semibold text-white">Tambah pengalaman</button>
		</form>
		<div class="mt-8 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
			{#each data.experiences as experience}
				<div class="flex items-center justify-between gap-4 px-5 py-5">
					<div><h2 class="font-bold text-zinc-950">{experience.nama}</h2><p class="mt-1 text-sm text-zinc-600">{experience.institusi} · {experience.tanggalMulai} - {experience.tanggalSelesai ?? 'Sekarang'}</p></div>
					<form method="POST" action="?/delete" use:enhance><input type="hidden" name="id" value={experience.id} /><button class="text-sm font-semibold text-red-700">Hapus</button></form>
				</div>
			{:else}<p class="px-5 py-8 text-zinc-600">Belum ada pengalaman.</p>{/each}
		</div>
	</div>
</main>
