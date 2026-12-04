<script lang="ts">
	type SessionUser = { email: string; role: string } | null;

	let { user }: { user: SessionUser } = $props();
</script>

<header class="border-b border-zinc-200 bg-white">
	<nav class="mx-auto flex max-w-6xl items-center justify-between gap-5 px-6 py-4">
		<a href="/" class="font-display text-lg font-extrabold text-zinc-950">
			Student Achievement
		</a>
		<div class="flex items-center gap-4 text-sm font-semibold">
			<a href="/portfolio" class="text-zinc-700 hover:text-emerald-800">Portofolio</a>
			{#if user}
				<a href="/dashboard" class="text-zinc-700 hover:text-emerald-800">Dashboard</a>
				<form method="POST" action="/logout">
					<button class="text-zinc-700 hover:text-emerald-800">Keluar</button>
				</form>
			{:else}
				<a href="/login" class="text-zinc-700 hover:text-emerald-800">Masuk</a>
				<a href="/register" class="btn-primary">Daftar</a>
			{/if}
		</div>
	</nav>
</header>
