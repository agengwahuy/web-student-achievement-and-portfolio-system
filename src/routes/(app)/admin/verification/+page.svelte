<script lang="ts">
	import { LABELS } from '$lib/constants';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<main class="min-h-[100dvh] bg-zinc-50 px-4 py-10">
	<div class="mx-auto max-w-5xl">
		<h1 class="text-3xl font-bold text-zinc-950">Verifikasi prestasi</h1>
		<form method="GET" class="mt-6 flex gap-3">
			<label class="sr-only" for="q">Cari nama kegiatan</label>
			<input id="q" name="q" value={data.q} class="w-full max-w-sm rounded-md border border-zinc-300 px-3 py-2" />
			<button class="rounded-md bg-emerald-800 px-4 py-2 text-sm font-semibold text-white">Cari</button>
		</form>
		<div class="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
			{#each data.rows as row}
				<a href={`/admin/verification/${row.achievement.id}`} class="block px-5 py-5 hover:bg-zinc-50">
					<p class="font-bold text-zinc-950">{row.achievement.namaKegiatan}</p>
					<p class="mt-1 text-sm text-zinc-600">{row.student.nama} · {row.student.nim} · {row.achievement.tanggalKegiatan}</p>
					{#if row.credentialHost}
						<p class="mt-1 text-xs text-zinc-600">Domain kredensial: {row.credentialHost}</p>
					{/if}
					{#if row.flags.length}
						<ul class="mt-2 flex flex-wrap gap-2">
							{#each row.flags as flag (flag)}
								<li class="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-950">
									{LABELS.flag[flag]}
								</li>
							{/each}
						</ul>
					{/if}
				</a>
			{:else}<p class="px-5 py-10 text-zinc-600">Tidak ada prestasi pending.</p>{/each}
		</div>
	</div>
</main>
