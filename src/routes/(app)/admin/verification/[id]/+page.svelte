<script lang="ts">
	import { enhance } from '$app/forms';
	import { LABELS } from '#lib/constants';
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<main class="min-h-[100dvh] bg-zinc-50 px-4 py-10">
	<article class="mx-auto max-w-3xl rounded-lg border border-zinc-200 bg-white p-6">
		<p class="text-sm font-semibold text-emerald-800">Verifikasi prestasi</p>
		<h1 class="mt-1 text-3xl font-bold text-zinc-950">{data.achievement.namaKegiatan}</h1>
		<div class="mt-5 grid gap-4 border-y border-zinc-200 py-5 sm:grid-cols-2">
			<p><span class="block text-sm text-zinc-500">Mahasiswa</span><strong>{data.student.nama}</strong></p>
			<p><span class="block text-sm text-zinc-500">NIM</span><strong>{data.student.nim}</strong></p>
			<p><span class="block text-sm text-zinc-500">Penyelenggara</span><strong>{data.achievement.penyelenggara}</strong></p>
			<p><span class="block text-sm text-zinc-500">Tanggal</span><strong>{data.achievement.tanggalKegiatan}</strong></p>
			<p><span class="block text-sm text-zinc-500">Kategori</span><strong>{data.category?.nama ?? '-'}</strong></p>
			<p><span class="block text-sm text-zinc-500">Peringkat</span><strong>{data.achievement.peringkat}</strong></p>
		</div>
		{#if data.achievement.deskripsi}
			<p class="mt-5 whitespace-pre-line text-zinc-700">{data.achievement.deskripsi}</p>
		{/if}
		<section class="mt-5">
			<h2 class="font-bold text-zinc-950">Tautan kredensial</h2>
			{#if data.achievement.credentialUrl && data.credentialHost}
				<a
					href={data.achievement.credentialUrl}
					target="_blank"
					rel="noopener noreferrer nofollow"
					class="mt-2 inline-block break-all font-semibold text-emerald-800"
				>
					{data.credentialHost} - {data.achievement.credentialUrl}
				</a>
			{:else}
				<p class="mt-2 text-sm text-red-700">Tautan kredensial tidak tersedia.</p>
			{/if}
		</section>
		{#if data.flags.length}
			<section class="mt-5">
				<h2 class="font-bold text-zinc-950">Penanda risiko</h2>
				<ul class="mt-2 flex flex-wrap gap-2">
					{#each data.flags as flag (flag)}
						<li class="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-950">
							{LABELS.flag[flag]}
						</li>
					{/each}
				</ul>
			</section>
		{/if}
		<section class="mt-5">
			<h2 class="font-bold text-zinc-950">Dokumen</h2>
			{#if data.documents.length}
				<ul class="mt-3 divide-y divide-zinc-200">
					{#each data.documents as document (document.id)}
						<li class="py-3">
							<a
								href={`/files/documents/${document.id}`}
								target="_blank"
								rel="noopener noreferrer"
								class="font-semibold text-emerald-800"
							>{document.namaAsli}</a>
							{#if document.mime === 'application/pdf'}
								<iframe
									title={`Pratinjau ${document.namaAsli}`}
									src={`/files/documents/${document.id}`}
									class="mt-3 h-96 w-full rounded-md border border-zinc-200"
								></iframe>
							{:else}
								<img
									src={`/files/documents/${document.id}`}
									alt={`Pratinjau ${document.namaAsli}`}
									class="mt-3 max-h-96 rounded-md border border-zinc-200 object-contain"
								/>
							{/if}
						</li>
					{/each}
				</ul>
			{:else}
				<p class="mt-3 text-sm text-red-700">Belum ada dokumen.</p>
			{/if}
		</section>
		{#if form?.verificationError}<p class="mt-5 text-sm font-semibold text-red-700">{form.verificationError}</p>{/if}
		{#if data.canDecide}
		<div class="mt-8 grid gap-4 border-t border-zinc-200 pt-5 sm:grid-cols-2">
			<form method="POST" action="?/approve" use:enhance>
				<button class="w-full rounded-md bg-emerald-800 px-4 py-3 font-semibold text-white">Setujui</button>
			</form>
			<form method="POST" action="?/reject" use:enhance class="grid gap-2">
				<label class="grid gap-2 text-sm font-semibold text-zinc-800" for="reason">
					Alasan penolakan
					<select id="reason" name="reason" required class="rounded-md border border-zinc-300 px-3 py-2">
						<option value="">Pilih alasan</option>
						{#each data.rejectionReasons as reason}
							<option value={reason}>{LABELS.rejectionReason[reason]}</option>
						{/each}
					</select>
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800" for="note">
					Catatan tambahan
					<textarea id="note" name="note" rows="3" maxlength="1000" class="rounded-md border border-zinc-300 px-3 py-2"></textarea>
				</label>
				<button class="rounded-md border border-red-300 px-4 py-3 font-semibold text-red-700">Tolak</button>
			</form>
		</div>
		{/if}
		{#if data.canDelete}
			<form
				method="POST"
				action="?/delete"
				onsubmit={(event) => {
					if (!confirm('Hapus prestasi ini untuk moderasi?')) event.preventDefault();
				}}
				class="mt-8 border-t border-zinc-200 pt-5"
			>
				<button class="rounded-md border border-red-300 px-4 py-3 font-semibold text-red-700">
					Hapus prestasi
				</button>
			</form>
		{/if}
	</article>
</main>
