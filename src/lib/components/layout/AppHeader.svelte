<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';

	type SessionUser = { email: string; role: string } | null;
	type Student = { nim: string } | null;

	let { user, student }: { user: SessionUser; student: Student } = $props();
	let currentPath = $derived(page.url.pathname);

	function isActive(path: string) {
		return currentPath === path || currentPath.startsWith(`${path}/`);
	}
</script>

<header class="border-b border-zinc-200 bg-white">
	<nav class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
		<a href="/dashboard" class="font-display text-lg font-extrabold text-zinc-950">
			Student Achievement
		</a>
		<div class="flex flex-wrap items-center gap-4 text-sm font-semibold">
			<a href="/dashboard" aria-current={isActive('/dashboard') ? 'page' : undefined}
				class:text-emerald-800={isActive('/dashboard')} class:text-zinc-700={!isActive('/dashboard')}>Dashboard</a>
			{#if user?.role === 'admin'}
				<a href="/admin/verification" aria-current={isActive('/admin') ? 'page' : undefined}
					class:text-emerald-800={isActive('/admin')} class:text-zinc-700={!isActive('/admin')}>Verifikasi</a>
				<a href="/admin/students" aria-current={isActive('/admin/students') ? 'page' : undefined}
					class:text-emerald-800={isActive('/admin/students')} class:text-zinc-700={!isActive('/admin/students')}>Mahasiswa</a>
			{:else}
				<a href="/achievements" aria-current={isActive('/achievements') ? 'page' : undefined}
					class:text-emerald-800={isActive('/achievements')} class:text-zinc-700={!isActive('/achievements')}>Prestasi</a>
				<a href="/experiences" aria-current={isActive('/experiences') ? 'page' : undefined}
					class:text-emerald-800={isActive('/experiences')} class:text-zinc-700={!isActive('/experiences')}>Pengalaman</a>
				<a href="/profile" aria-current={isActive('/profile') ? 'page' : undefined}
					class:text-emerald-800={isActive('/profile')} class:text-zinc-700={!isActive('/profile')}>Profil</a>
				{#if student}
					<a href={`/portfolio/${student.nim}`} class="text-zinc-700 hover:text-emerald-800">Portofolio saya</a>
				{/if}
			{/if}
			<form method="POST" action="/logout" use:enhance>
				<button class="text-zinc-700 hover:text-emerald-800">Keluar</button>
			</form>
		</div>
	</nav>
</header>
