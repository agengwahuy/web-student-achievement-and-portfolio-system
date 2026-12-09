<script lang="ts">
	import { page } from '$app/state';
	import AccountMenu from '$lib/components/layout/AccountMenu.svelte';
	import LanguageSwitcher from '$lib/components/ui/LanguageSwitcher.svelte';
	import { useT } from '$lib/i18n/context';
	type SessionUser = { email: string; role: string; name: string } | null;

	let { user }: { user: SessionUser } = $props();
	let currentPath = $derived(page.url.pathname);
	const t = useT();

	function isActive(path: string) {
		return currentPath === path || currentPath.startsWith(`${path}/`);
	}

	const linkClass =
		'whitespace-nowrap transition-colors hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800';
	const menuLinkClass =
		'rounded-md px-3 py-2 text-zinc-800 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-emerald-800';
</script>

<header class="border-b border-zinc-200 bg-white">
	<nav
		class="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6"
		aria-label="Main navigation"
	>
		<a
			href="/"
			class="shrink-0 whitespace-nowrap font-display text-[13px] font-extrabold text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800 sm:text-lg"
		>
			Student Achievement
		</a>

		<div class="flex items-center gap-1.5 sm:gap-4">
			<div class="hidden items-center gap-4 text-sm font-semibold md:flex">
				{#if user}
					<a href="/dashboard" class={`${linkClass} text-zinc-700`}>{t('nav.dashboard')}</a>
					<a
						href="/portfolio"
						aria-current={isActive('/portfolio') ? 'page' : undefined}
						class={linkClass}
						class:text-emerald-800={isActive('/portfolio')}
						class:text-zinc-700={!isActive('/portfolio')}
					>
						{t('nav.explore')}
					</a>
					<a href="/bookmarks" class={`${linkClass} text-zinc-700`}>{t('nav.bookmarks')}</a>
					<a href="/notifications" class={`${linkClass} text-zinc-700`}>{t('nav.notifications')}</a>
				{:else}
					<a
						href="/portfolio"
						aria-current={isActive('/portfolio') ? 'page' : undefined}
						class={linkClass}
						class:text-emerald-800={isActive('/portfolio')}
						class:text-zinc-700={!isActive('/portfolio')}
					>
						{t('nav.explore')}
					</a>
					<a href="/login" class={`${linkClass} text-zinc-700`}>{t('nav.login')}</a>
					<a href="/register" class="btn-primary whitespace-nowrap">{t('nav.register')}</a>
				{/if}
			</div>

			<details class="relative md:hidden">
				<summary
					class="cursor-pointer list-none rounded-md border border-zinc-300 px-2 py-2 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 sm:px-3"
				>
					{t('nav.menu')}
				</summary>
				<div
					class="absolute right-0 z-10 mt-2 grid min-w-48 gap-1 rounded-md border border-zinc-200 bg-white p-2 text-sm font-semibold shadow-lg"
				>
					{#if user}
						<a href="/dashboard" class={menuLinkClass}>{t('nav.dashboard')}</a>
						<a href="/portfolio" class={menuLinkClass}>{t('nav.explore')}</a>
						<a href="/bookmarks" class={menuLinkClass}>{t('nav.bookmarks')}</a>
						<a href="/notifications" class={menuLinkClass}>{t('nav.notifications')}</a>
					{:else}
						<a href="/portfolio" class={menuLinkClass}>{t('nav.explore')}</a>
						<a href="/login" class={menuLinkClass}>{t('nav.login')}</a>
						<a href="/register" class={menuLinkClass}>{t('nav.register')}</a>
					{/if}
				</div>
			</details>

			<LanguageSwitcher />
			{#if user}
				<AccountMenu {user} />
			{/if}
		</div>
	</nav>
</header>
