<script lang="ts">
	import Pagination from '$lib/components/ui/Pagination.svelte';
	import StatusBadge from '$lib/components/ui/StatusBadge.svelte';
	import { useT } from '$lib/i18n/context';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	const t = useT();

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
			<div><p class="text-sm font-semibold text-emerald-800">{t('nav.achievements')}</p><h1 class="mt-1 text-3xl font-bold text-zinc-950">{t('achievements.heading')}</h1></div>
			<a href="/achievements/new" class="rounded-md bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white">{t('achievements.add')}</a>
		</div>
		<form method="GET" class="mt-6 grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
			<label class="grid gap-1 text-sm font-semibold text-zinc-800 lg:col-span-2">{t('achievements.search')}
				<input name="q" value={data.filters.q} class="rounded-md border border-zinc-300 px-3 py-2" />
			</label>
			<label class="grid gap-1 text-sm font-semibold text-zinc-800">{t('achievements.category')}
				<select name="kategori" class="rounded-md border border-zinc-300 px-3 py-2"><option value="">{t('achievements.all')}</option>{#each data.categories as category}<option value={category.id} selected={data.filters.kategori === String(category.id)}>{category.nama}</option>{/each}</select>
			</label>
			<label class="grid gap-1 text-sm font-semibold text-zinc-800">{t('achievements.level')}
				<select name="tingkat" class="rounded-md border border-zinc-300 px-3 py-2"><option value="">{t('achievements.all')}</option><option value="campus" selected={data.filters.tingkat === 'campus'}>{t('level.campus')}</option><option value="city" selected={data.filters.tingkat === 'city'}>{t('level.city')}</option><option value="province" selected={data.filters.tingkat === 'province'}>{t('level.province')}</option><option value="national" selected={data.filters.tingkat === 'national'}>{t('level.national')}</option><option value="international" selected={data.filters.tingkat === 'international'}>{t('level.international')}</option></select>
			</label>
			<label class="grid gap-1 text-sm font-semibold text-zinc-800">{t('achievements.status')}
				<select name="status" class="rounded-md border border-zinc-300 px-3 py-2"><option value="">{t('achievements.all')}</option><option value="pending" selected={data.filters.status === 'pending'}>{t('status.pending')}</option><option value="verified" selected={data.filters.status === 'verified'}>{t('status.verified')}</option><option value="rejected" selected={data.filters.status === 'rejected'}>{t('status.rejected')}</option></select>
			</label>
			<label class="grid gap-1 text-sm font-semibold text-zinc-800">{t('achievements.year')}
				<input name="tahun" value={data.filters.tahun} inputmode="numeric" class="rounded-md border border-zinc-300 px-3 py-2" />
			</label>
			<label class="grid gap-1 text-sm font-semibold text-zinc-800">{t('achievements.sort')}
				<select name="sort" class="rounded-md border border-zinc-300 px-3 py-2"><option value="terbaru" selected={data.filters.sort === 'terbaru'}>{t('achievements.latest')}</option><option value="terlama" selected={data.filters.sort === 'terlama'}>{t('achievements.oldest')}</option><option value="nama" selected={data.filters.sort === 'nama'}>{t('achievements.name')}</option></select>
			</label>
			<button class="h-10 self-end rounded-md bg-emerald-800 px-4 text-sm font-semibold text-white">{t('achievements.apply')}</button>
		</form>
		<p class="mt-4 text-sm text-zinc-600">{t('achievements.total', { count: data.total })}</p>
		<div class="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
			{#each data.achievements as achievement (achievement.id)}
				<a href={`/achievements/${achievement.id}`} class="block px-5 py-5 hover:bg-zinc-50">
					<div class="flex justify-between gap-4"><div><h2 class="font-bold text-zinc-950">{achievement.namaKegiatan}</h2><p class="mt-1 text-sm text-zinc-600">{achievement.penyelenggara} · {achievement.tanggalKegiatan}</p></div><StatusBadge status={achievement.status} /></div>
				</a>
			{:else}<p class="px-5 py-10 text-zinc-600">{t('achievements.empty')}</p>{/each}
		</div>
		<Pagination
			page={data.page}
			pageCount={data.pageCount}
			previousHref={pageHref(data.page - 1)}
			nextHref={pageHref(data.page + 1)}
		/>
	</div>
</main>
