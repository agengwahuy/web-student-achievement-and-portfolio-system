<script lang="ts">
	import { enhance } from '$app/forms';
	import { useT } from '$lib/i18n/context';

	let { user }: { user: { email: string; role: string; name: string } } = $props();
	const t = useT();
	let initials = $derived(user.name.trim().charAt(0).toUpperCase());
</script>

<details class="relative shrink-0">
	<summary
		class="grid h-9 w-9 cursor-pointer list-none place-items-center rounded-full bg-zinc-100 text-sm font-bold text-zinc-800 ring-1 ring-zinc-300 transition-colors hover:bg-emerald-50 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 sm:h-10 sm:w-10"
		aria-label={t('nav.account')}
		title={t('nav.account')}
	>
		{initials || '?'}
	</summary>
	<div
		class="absolute right-0 z-10 mt-2 grid min-w-52 gap-1 rounded-md border border-zinc-200 bg-white p-2 text-sm font-semibold shadow-lg"
	>
		<div class="px-3 py-2">
			<p class="truncate text-sm font-bold text-zinc-900">{user.name}</p>
			<p class="mt-0.5 truncate text-xs font-medium text-zinc-500">{user.email}</p>
		</div>
		{#if user.role === 'student'}
			<a
				href="/profile"
				class="rounded-md px-3 py-2 text-zinc-800 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-emerald-800"
			>
				{t('nav.myProfile')}
			</a>
		{/if}
		<form method="POST" action="/logout" use:enhance>
			<button
				class="w-full rounded-md px-3 py-2 text-left text-zinc-800 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-emerald-800"
			>
				{t('nav.logout')}
			</button>
		</form>
	</div>
</details>
