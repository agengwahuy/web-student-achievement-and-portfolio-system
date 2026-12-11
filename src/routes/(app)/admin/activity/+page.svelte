<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const actionLabels: Record<string, string> = {
		user_created: 'Akun staf dibuat',
		user_role_changed: 'Peran akun diubah',
		user_deactivated: 'Akun dinonaktifkan',
		user_activated: 'Akun diaktifkan',
		password_reset: 'Password diatur ulang',
		achievement_verified: 'Prestasi diverifikasi',
		achievement_rejected: 'Prestasi ditolak',
		achievement_submitted: 'Prestasi diajukan',
		achievement_updated: 'Prestasi diperbarui',
		achievement_story_updated: 'Cerita prestasi diperbarui',
		achievement_deleted: 'Prestasi dihapus',
		document_added: 'Dokumen ditambahkan',
		document_deleted: 'Dokumen dihapus',
		experience_created: 'Pengalaman dibuat',
		experience_updated: 'Pengalaman diperbarui',
		experience_deleted: 'Pengalaman dihapus',
		student_updated: 'Profil mahasiswa diperbarui',
		student_deleted: 'Akun mahasiswa dihapus'
	};
</script>

<main class="mx-auto max-w-5xl px-6 py-10">
	<h1 class="text-3xl font-bold text-zinc-950">Riwayat aktivitas</h1>
	<p class="mt-2 text-sm text-zinc-600">Menampilkan 100 aktivitas terbaru. Riwayat ini hanya dapat dilihat.</p>
	<ol class="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
		{#each data.rows as row (row.id)}
			<li class="grid gap-2 px-5 py-4 sm:grid-cols-[1fr_auto] sm:items-start">
				<div>
					<p class="font-semibold text-zinc-950">
						{actionLabels[row.action] ?? row.action}
						<span class="font-normal text-zinc-600">· {row.entityType} #{row.entityId}</span>
					</p>
					<p class="mt-1 text-sm text-zinc-600">
						Pelaku: {row.actorEmail ?? 'Akun dihapus'}
					</p>
					{#if row.meta}
						<p class="mt-1 break-all text-xs text-zinc-500">{row.meta}</p>
					{/if}
				</div>
				<time class="text-sm text-zinc-500" datetime={row.createdAt.toISOString()}>
					{row.createdAt.toLocaleString('id-ID')}
				</time>
			</li>
		{:else}
			<li class="px-5 py-8 text-sm text-zinc-600">Belum ada aktivitas.</li>
		{/each}
	</ol>
</main>
