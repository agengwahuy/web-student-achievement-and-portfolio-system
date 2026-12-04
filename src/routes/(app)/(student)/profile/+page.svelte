<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<main class="min-h-[100dvh] bg-zinc-50 px-4 py-10">
	<section class="mx-auto max-w-3xl">
		<h1 class="text-3xl font-bold text-zinc-950">Profil mahasiswa</h1>
		<div class="mt-6 rounded-lg border border-zinc-200 bg-white p-6">
			<form method="POST" action="?/photo" enctype="multipart/form-data" use:enhance class="grid gap-3 sm:grid-cols-[8rem_1fr] sm:items-end">
				<div class="grid h-28 w-28 place-items-center overflow-hidden rounded-md border border-zinc-300 bg-zinc-100 text-sm text-zinc-500">
					{#if data.student.fotoPath}<img src={`/files/photos/${data.student.id}`} alt={`Foto ${data.student.nama}`} class="h-full w-full object-cover" />{:else}Belum ada foto{/if}
				</div>
				<div class="grid gap-2">
					<label class="text-sm font-semibold text-zinc-800" for="foto">Foto profil</label>
					<input id="foto" name="foto" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" class="rounded-md border border-zinc-300 p-2" />
					<button class="w-fit rounded-md bg-emerald-800 px-4 py-2 text-sm font-semibold text-white">Ganti foto</button>
					{#if form?.photoError}<p class="text-sm font-semibold text-red-700">{form.photoError}</p>{/if}
					{#if form?.photoSuccess}<p class="text-sm font-semibold text-emerald-800">Foto berhasil diperbarui.</p>{/if}
				</div>
			</form>
		</div>
		<form method="POST" action="?/update" use:enhance class="mt-6 grid gap-5 rounded-lg border border-zinc-200 bg-white p-6">
			<div class="grid gap-5 sm:grid-cols-2">
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">Nama
					<input name="nama" value={data.student.nama} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">NIM
					<input value={data.student.nim} disabled class="rounded-md border border-zinc-200 bg-zinc-100 px-3 py-2.5 text-zinc-600" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">Program studi
					<input name="programStudi" value={data.student.programStudi} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">Fakultas
					<input name="fakultas" value={data.student.fakultas} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">Email
					<input name="email" type="email" value={data.student.email} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">Nomor HP
					<input name="noHp" value={data.student.noHp} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">Angkatan
					<input name="angkatan" value={data.student.angkatan} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">LinkedIn
					<input name="linkedinUrl" value={data.student.linkedinUrl} placeholder="https://" class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
			</div>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">Headline
				<input name="headline" value={data.student.headline ?? ''} maxlength="120" class="rounded-md border border-zinc-300 px-3 py-2.5" />
			</label>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">Biografi
				<textarea name="bio" rows="4" maxlength="2000" class="rounded-md border border-zinc-300 px-3 py-2.5">{data.student.bio}</textarea>
			</label>
			<label class="flex items-center gap-3 text-sm font-semibold text-zinc-800">
				<input type="checkbox" name="isPublic" value="true" checked={data.student.isPublic} class="h-4 w-4" />
				Tampilkan portofolio secara publik
			</label>
			<a href={`/portfolio/${data.student.nim}`} class="text-sm font-semibold text-emerald-800">
				Lihat portofolio
			</a>
			{#if form?.success}<p class="text-sm font-semibold text-emerald-800">Profil berhasil disimpan.</p>{/if}
			<button class="w-fit rounded-md bg-emerald-800 px-5 py-3 font-semibold text-white">Simpan profil</button>
		</form>
	</section>
</main>
