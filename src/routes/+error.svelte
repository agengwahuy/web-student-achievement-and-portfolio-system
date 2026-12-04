<script lang="ts">
	import { page } from '$app/state';

	let message = $derived(
		page.status === 404
			? 'Halaman yang kamu cari tidak ditemukan.'
			: page.status === 403
				? 'Kamu tidak memiliki akses ke halaman ini.'
				: 'Terjadi kesalahan. Silakan coba lagi.'
	);
</script>

<svelte:head>
	<title>{page.status} · Student Achievement</title>
</svelte:head>

<main class="grid min-h-screen place-items-center px-6 py-16">
	<section class="max-w-lg text-center">
		<p class="text-sm font-bold uppercase tracking-widest text-emerald-800">{page.status}</p>
		<h1 class="mt-3 text-3xl font-bold text-zinc-950">Ada kendala</h1>
		<p class="mt-3 text-zinc-600">{message}</p>
		<a href="/" class="btn-primary mt-7 inline-flex">Kembali ke beranda</a>
	</section>
</main>
