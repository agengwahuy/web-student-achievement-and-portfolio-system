<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Mahasiswa Berprestasi</title>
</svelte:head>

<main class="mx-auto grid min-h-screen max-w-6xl items-center gap-14 px-6 py-16 lg:grid-cols-2 lg:gap-20">
	<section class="text-left">
		<h1 class="font-display text-5xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">
			Halo, mahasiswa berprestasi
		</h1>

		<p class="mt-6 max-w-md text-lg leading-relaxed text-muted">
			Catat prestasi dan pengalamanmu, lalu bagikan portofolio yang sudah kamu verifikasi.
		</p>

		<a href={data.user ? '/dashboard' : '/login'} class="btn-primary mt-8">
			{data.user ? 'Ke Dashboard' : 'Masuk'}
		</a>
		<a href="/portfolio" class="ml-4 mt-8 inline-flex font-semibold text-emerald-800">
			Jelajahi portofolio
		</a>
	</section>
</main>