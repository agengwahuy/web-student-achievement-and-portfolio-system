<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{data.student.nama} · Portofolio</title>
</svelte:head>

<main class="mx-auto max-w-5xl px-6 py-10">
	{#if data.isOwner && !data.isPublic}
		<p class="mb-6 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
			Portofolio ini belum publik. Aktifkan di <a href="/profile" class="font-bold underline">Profil</a>.
		</p>
	{/if}
	<header class="flex flex-col gap-6 border-b border-zinc-200 pb-7 sm:flex-row sm:items-center">
		<div class="grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-full bg-zinc-100 text-sm text-zinc-500">
			{#if data.student.fotoPath}
				<img
					src={`/files/photos/${data.student.id}`}
					alt={`Foto ${data.student.nama}`}
					class="h-full w-full object-cover"
				/>
			{:else}
				Foto
			{/if}
		</div>
		<div class="min-w-0 flex-1">
			<p class="text-sm font-semibold text-emerald-800">{data.student.programStudi} · {data.student.fakultas}</p>
			<h1 class="mt-1 text-4xl font-bold text-zinc-950">{data.student.nama}</h1>
			{#if data.student.headline}
				<p class="mt-2 text-lg text-zinc-700">{data.student.headline}</p>
			{/if}
			{#if data.student.bio}
				<p class="mt-4 max-w-3xl whitespace-pre-line text-zinc-700">{data.student.bio}</p>
			{/if}
			{#if data.student.linkedinUrl}
				<a
					href={data.student.linkedinUrl}
					target="_blank"
					rel="noopener noreferrer nofollow"
					class="mt-3 inline-block font-semibold text-emerald-800"
				>LinkedIn</a>
			{/if}
		</div>
		{#if data.isOwner}
			<a href="/profile" class="rounded-md border border-zinc-300 px-4 py-2 text-sm font-semibold">Edit profil</a>
		{/if}
	</header>

	<section class="mt-8">
		<h2 class="text-2xl font-bold text-zinc-950">Prestasi terverifikasi</h2>
		{#if data.achievementRows.length === 0}
			<p class="mt-4 rounded-md border border-zinc-200 bg-white p-5 text-zinc-600">
				Belum ada prestasi terverifikasi.
			</p>
		{:else}
			{#each data.categoryRows as category (category.id)}
				{@const rows = data.achievementRows.filter((row) => row.category.id === category.id)}
				{#if rows.length}
					<h3 class="mt-6 font-bold text-zinc-800">{category.nama}</h3>
					<div class="mt-3 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
						{#each rows as row (row.achievement.id)}
							<article class="px-5 py-5">
								<h4 class="font-bold text-zinc-950">{row.achievement.namaKegiatan}</h4>
								<p class="mt-1 text-sm text-zinc-600">
									{row.achievement.tingkat} · {row.achievement.penyelenggara} · {row.achievement.tanggalKegiatan}
									· {row.achievement.peringkat}
								</p>
								{#if row.achievement.deskripsi}
									<p class="mt-3 whitespace-pre-line text-sm text-zinc-700">{row.achievement.deskripsi}</p>
								{/if}
							</article>
						{/each}
					</div>
				{/if}
			{/each}
		{/if}
	</section>

	<section class="mt-8">
		<h2 class="text-2xl font-bold text-zinc-950">Pengalaman</h2>
		<div class="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
			{#each data.experienceRows as experience (experience.id)}
				<article class="px-5 py-5">
					<h3 class="font-bold text-zinc-950">{experience.nama}</h3>
					<p class="mt-1 text-sm text-zinc-600">
						{experience.institusi} · {experience.peran ?? experience.tipe}
						· {experience.tanggalMulai} - {experience.tanggalSelesai ?? 'Sekarang'}
					</p>
					{#if experience.deskripsi}
						<p class="mt-3 whitespace-pre-line text-sm text-zinc-700">{experience.deskripsi}</p>
					{/if}
				</article>
			{:else}
				<p class="px-5 py-8 text-zinc-600">Belum ada pengalaman.</p>
			{/each}
		</div>
	</section>
	{#if !data.isOwner}
		<p class="mt-8 text-center text-sm text-zinc-600">
			<a href="/login" class="font-semibold text-emerald-800">Masuk untuk membuat portofoliomu</a>
		</p>
	{/if}
</main>
