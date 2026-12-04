<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const counts = $derived(data.counts ?? { pending: 0, verified: 0, rejected: 0 });
</script>

<main class="min-h-[100dvh] bg-zinc-50 px-4 py-10">
	<div class="mx-auto max-w-5xl">
		<div class="flex items-center justify-between border-b border-zinc-200 pb-5">
			<div>
				<p class="text-sm font-semibold text-emerald-800">Dashboard</p>
				<h1 class="mt-1 text-3xl font-bold text-zinc-950">Ringkasan akun</h1>
			</div>
			<form method="POST" action="/logout">
				<button class="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800">Keluar</button>
			</form>
		</div>
		{#if data.role === 'admin'}
			<section class="mt-8 grid gap-4 sm:grid-cols-2">
				<div class="border-l-4 border-emerald-700 bg-white p-5"><p class="text-sm text-zinc-600">Prestasi pending</p><strong class="text-4xl text-zinc-950">{data.pending}</strong></div>
				<div class="border-l-4 border-zinc-700 bg-white p-5"><p class="text-sm text-zinc-600">Total mahasiswa</p><strong class="text-4xl text-zinc-950">{data.totalMahasiswa}</strong></div>
			</section>
		{:else}
			<section class="mt-8 grid gap-4 sm:grid-cols-3">
				<div class="border-l-4 border-amber-500 bg-white p-5"><p class="text-sm text-zinc-600">Menunggu</p><strong class="text-4xl text-zinc-950">{counts.pending}</strong></div>
				<div class="border-l-4 border-emerald-700 bg-white p-5"><p class="text-sm text-zinc-600">Terverifikasi</p><strong class="text-4xl text-zinc-950">{counts.verified}</strong></div>
				<div class="border-l-4 border-red-600 bg-white p-5"><p class="text-sm text-zinc-600">Ditolak</p><strong class="text-4xl text-zinc-950">{counts.rejected}</strong></div>
			</section>
			<section class="mt-8">
				<h2 class="text-xl font-bold text-zinc-950">5 prestasi terbaru</h2>
				<div class="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
					{#each data.recent as achievement}
						<div class="flex justify-between px-4 py-4"><span>{achievement.namaKegiatan}</span><span class="text-sm text-zinc-600">{achievement.status}</span></div>
					{:else}<p class="px-4 py-8 text-zinc-600">Belum ada prestasi.</p>{/each}
				</div>
			</section>
		{/if}
	</div>
</main>
