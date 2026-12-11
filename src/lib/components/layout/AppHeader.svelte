<script lang="ts">
	import { page } from '$app/state';
	import AccountMenu from '#lib/components/layout/AccountMenu.svelte';
	import LanguageSwitcher from '#lib/components/ui/LanguageSwitcher.svelte';
	import { useT } from '#lib/i18n/context';

	type SessionUser = { email: string; role: string; name: string } | null;

	let { user, unreadCount = 0 }: { user: SessionUser; unreadCount?: number } = $props();
	let currentPath = $derived(page.url.pathname);
	const t = useT();

	function isActive(path: string) {
		return currentPath === path || currentPath.startsWith(`${path}/`);
	}

	const desktopLinkClass =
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
			href="/dashboard"
			class="shrink-0 whitespace-nowrap font-display text-[13px] font-extrabold text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800 sm:text-lg"
		>
			Student Achievement
		</a>

		<div class="flex items-center gap-1.5 sm:gap-4">
			<div class="hidden items-center gap-4 text-sm font-semibold lg:flex xl:gap-5">
				<a
					href="/dashboard"
					aria-current={isActive('/dashboard') ? 'page' : undefined}
					class={desktopLinkClass}
					class:text-emerald-800={isActive('/dashboard')}
					class:text-zinc-700={!isActive('/dashboard')}
				>
					{t('nav.dashboard')}
				</a>
				<a
					href="/portfolio"
					aria-current={isActive('/portfolio') ? 'page' : undefined}
					class={desktopLinkClass}
					class:text-emerald-800={isActive('/portfolio')}
					class:text-zinc-700={!isActive('/portfolio')}
				>
					{t('nav.explore')}
				</a>
				{#if user?.role === 'admin' || user?.role === 'verifier'}
					<a
						href="/admin/verification"
						aria-current={isActive('/admin/verification') ? 'page' : undefined}
						class={desktopLinkClass}
						class:text-emerald-800={isActive('/admin/verification')}
						class:text-zinc-700={!isActive('/admin/verification')}
					>
						{t('nav.verification')}
					</a>
					{#if user.role === 'admin'}
						<a href="/admin/students" class={`${desktopLinkClass} text-zinc-700`}>{t('nav.students')}</a>
						<a href="/admin/users" class={`${desktopLinkClass} text-zinc-700`}>{t('nav.users')}</a>
						<a href="/admin/activity" class={`${desktopLinkClass} text-zinc-700`}>Aktivitas</a>
					{/if}
				{:else}
					<a
						href="/bookmarks"
						aria-current={isActive('/bookmarks') ? 'page' : undefined}
						class={desktopLinkClass}
						class:text-emerald-800={isActive('/bookmarks')}
						class:text-zinc-700={!isActive('/bookmarks')}
					>
						{t('nav.bookmarks')}
					</a>
					<a
						href="/notifications"
						aria-current={isActive('/notifications') ? 'page' : undefined}
						class={`${desktopLinkClass} relative`}
						class:text-emerald-800={isActive('/notifications')}
						class:text-zinc-700={!isActive('/notifications')}
					>
						{t('nav.notifications')}
						{#if unreadCount > 0}
							<span
								class="ml-1 inline-flex min-w-5 justify-center rounded-full bg-emerald-800 px-1 text-xs text-white"
							>
								{unreadCount}
							</span>
						{/if}
					</a>
				{/if}
			</div>

			<details class="relative lg:hidden">
				<summary
					class="cursor-pointer list-none rounded-md border border-zinc-300 px-2 py-2 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 sm:px-3"
				>
					{t('nav.menu')}
				</summary>
				<div
					class="absolute right-0 z-10 mt-2 grid min-w-52 gap-1 rounded-md border border-zinc-200 bg-white p-2 text-sm font-semibold shadow-lg"
				>
					<a href="/dashboard" class={menuLinkClass}>{t('nav.dashboard')}</a>
					<a href="/portfolio" class={menuLinkClass}>{t('nav.explore')}</a>
					{#if user?.role === 'admin' || user?.role === 'verifier'}
						<a href="/admin/verification" class={menuLinkClass}>{t('nav.verification')}</a>
						{#if user.role === 'admin'}
							<a href="/admin/students" class={menuLinkClass}>{t('nav.students')}</a>
							<a href="/admin/users" class={menuLinkClass}>{t('nav.users')}</a>
							<a href="/admin/activity" class={menuLinkClass}>Aktivitas</a>
						{/if}
					{:else}
						<a href="/bookmarks" class={menuLinkClass}>{t('nav.bookmarks')}</a>
						<a href="/notifications" class={menuLinkClass}>
							{t('nav.notifications')}
							{#if unreadCount > 0}({unreadCount}){/if}
						</a>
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
