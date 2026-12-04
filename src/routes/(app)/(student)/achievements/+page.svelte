<script lang="ts">
	import Pagination from '$lib/components/ui/Pagination.svelte';
	import StatusBadge from '$lib/components/ui/StatusBadge.svelte';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();

	function pageHref(page: number) {
		const params = new URLSearchParams({
			q: data.filters.q ?? '',
			kategori: data.filters.kategori ?? '',
			tingkat: data.filters.tingkat ?? '',
			status: data.filters.status ?? '',
			tahun: data.filters.tahun ?? '',
			sort: data.filters.sort ?? 'terbaru',
			page: String(page)
		});
		return `?${params}`;
	}
</script>

<main class="min-h-[100dvh] bg-zinc-50 px-4 py-10">
	<div class="mx-auto max-w-5xl">
		<div class="flex items-end justify-between border-b border-zinc-200 pb-5">
			<div><p class="text-sm font-semibold text-emerald-800">Prestasi</p><h1 class="mt-1 text-3xl font-bold text-zinc-950">Daftar pencapaian</h1></div>
			<a href="/achievements/new" class="rounded-md bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white">Tambah prestasi</a>
		</div>
		<form method="GET" class="mt-6 grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
			<label class="grid gap-1 text-sm font-semibold text-zinc-800 lg:col-span-2">Cari
				<input name="q" value={data.filters.q} class="rounded-md border border-zinc-300 px-3 py-2" />
			</label>
			<label class="grid gap-1 text-sm font-semibold text-zinc-800">Kategori
				<select name="kategori" class="rounded-md border border-zinc-300 px-3 py-2"><option value="">Semua</option>{#each data.categories as category}<option value={category.id} selected={data.filters.kategori === String(category.id)}>{category.nama}</option>{/each}</select>
			</label>
			<label class="grid gap-1 text-sm font-semibold text-zinc-800">Tingkat
				<select name="tingkat" class="rounded-md border border-zinc-300 px-3 py-2"><option value="">Semua</option><option value="campus" selected={data.filters.tingkat === 'campus'}>Kampus</option><option value="city" selected={data.filters.tingkat === 'city'}>Kota/Kabupaten</option><option value="province" selected={data.filters.tingkat === 'province'}>Provinsi</option><option value="national" selected={data.filters.tingkat === 'national'}>Nasional</option>				<option value="international" selected={data.filters.tingkat === 'international'}>Internasional</option></select>
			</label>
			<label class="grid gap-1 text-sm font-semibold text-zinc-800">Status
				<select name="status" class="rounded-md border border-zinc-300 px-3 py-2"><option value="">Semua</option><option value="pending" selected={data.filters.status === 'pending'}>Pending</option><option value="verified" selected={data.filters.status === 'verified'}>Verified</option><option value="rejected" selected={data.filters.status === 'rejected'}>Rejected</option></select>
			</label>
			<label class="grid gap-1 text-sm font-semibold text-zinc-800">Tahun
				<input name="tahun" value={data.filters.tahun} inputmode="numeric" class="rounded-md border border-zinc-300 px-3 py-2" />
			</label>
			<label class="grid gap-1 text-sm font-semibold text-zinc-800">Urutan
				<select name="sort" class="rounded-md border border-zinc-300 px-3 py-2"><option value="terbaru" selected={data.filters.sort === 'terbaru'}>Terbaru</option><option value="terlama" selected={data.filters.sort === 'terlama'}>Terlama</option><option value="nama" selected={data.filters.sort === 'nama'}>Nama</option></select>
			</label>
			<button class="h-10 self-end rounded-md bg-emerald-800 px-4 text-sm font-semibold text-white">Terapkan</button>
		</form>
		<p class="mt-4 text-sm text-zinc-600">Total: {data.total} hasil</p>
		<div class="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
			{#each data.achievements as achievement}
				<a href={`/achievements/${achievement.id}`} class="block px-5 py-5 hover:bg-zinc-50">
					<div class="flex justify-between gap-4"><div><h2 class="font-bold text-zinc-950">{achievement.namaKegiatan}</h2><p class="mt-1 text-sm text-zinc-600">{achievement.penyelenggara} · {achievement.tanggalKegiatan}</p></div><StatusBadge status={achievement.status} /></div>
				</a>
			{:else}<p class="px-5 py-10 text-zinc-600">Belum ada prestasi.</p>{/each}
		</div>
		<Pagination
			page={data.page}
			pageCount={data.pageCount}
			previousHref={pageHref(data.page - 1)}
			nextHref={pageHref(data.page + 1)}
		/>
	</div>
</main>
