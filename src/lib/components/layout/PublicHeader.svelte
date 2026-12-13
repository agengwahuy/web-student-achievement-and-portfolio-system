<script lang="ts">
	import { page } from '$app/state';
	import AccountMenu from '#lib/components/layout/AccountMenu.svelte';
	import LanguageSwitcher from '#lib/components/ui/LanguageSwitcher.svelte';
	import { useT } from '#lib/i18n/context';
	type SessionUser = { email: string; role: string; name: string } | null;

	let { user }: { user: SessionUser } = $props();
	let currentPath = $derived(page.url.pathname);
	const t = useT();

	function isActive(path: string) {
		return currentPath === path || currentPath.startsWith(`${path}/`);
	}

	function isExploreRankingActive() {
		return isActive('/portfolio') || isActive('/ranking');
	}

	function isMainPage() {
		return currentPath === '/';
	}

	const linkClass =
		'whitespace-nowrap border-b-2 border-transparent py-2 transition-colors hover:border-brand-600 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500';
	const segmentLinkClass =
		'whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold transition-colors hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500';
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
			class="shrink-0 whitespace-nowrap font-display text-[13px] font-extrabold text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500 sm:text-lg"
		>
			Student Achievement
		</a>

		<div class="flex items-center gap-1.5 sm:gap-4">
			<div class="hidden items-center gap-4 text-sm font-semibold md:flex">
				{#if user}
					<a
						href="/dashboard"
						aria-current={isActive('/dashboard') ? 'page' : undefined}
						class={linkClass}
						class:border-brand-600={isActive('/dashboard')}
						class:text-brand-700={isActive('/dashboard')}
						class:text-ink={!isActive('/dashboard')}
					>
						{t('nav.dashboard')}
					</a>
					{#if isMainPage()}
						<a
							href="/portfolio"
							aria-current={isActive('/portfolio') ? 'page' : undefined}
							class={`${linkClass} text-ink`}
						>
							{t('nav.explore')}
						</a>
					{:else}
						<div
							class="flex items-center rounded-full"
							class:bg-zinc-100={isExploreRankingActive()}
							class:p-1={isExploreRankingActive()}
						>
							<a
								href="/portfolio"
								aria-current={isActive('/portfolio') ? 'page' : undefined}
								class={segmentLinkClass}
								class:bg-white={isActive('/portfolio')}
								class:text-ink={isActive('/portfolio')}
								class:text-muted={!isActive('/portfolio')}
								class:shadow-sm={isActive('/portfolio')}
							>
								{t('nav.explore')}
							</a>
							<a
								href="/ranking"
								aria-current={isActive('/ranking') ? 'page' : undefined}
								class={segmentLinkClass}
								class:bg-white={isActive('/ranking')}
								class:text-ink={isActive('/ranking')}
								class:text-muted={!isActive('/ranking')}
								class:shadow-sm={isActive('/ranking')}
							>
								{t('nav.ranking')}
							</a>
						</div>
					{/if}
					<a
						href="/bookmarks"
						aria-current={isActive('/bookmarks') ? 'page' : undefined}
						class={linkClass}
						class:border-brand-600={isActive('/bookmarks')}
						class:text-brand-700={isActive('/bookmarks')}
						class:text-ink={!isActive('/bookmarks')}
					>
						{t('nav.bookmarks')}
					</a>
					<a
						href="/notifications"
						aria-current={isActive('/notifications') ? 'page' : undefined}
						class={linkClass}
						class:border-brand-600={isActive('/notifications')}
						class:text-brand-700={isActive('/notifications')}
						class:text-ink={!isActive('/notifications')}
					>
						{t('nav.notifications')}
					</a>
				{:else}
					{#if isMainPage()}
						<a
							href="/portfolio"
							aria-current={isActive('/portfolio') ? 'page' : undefined}
							class={`${linkClass} text-ink`}
						>
							{t('nav.explore')}
						</a>
					{:else}
						<div
							class="flex items-center rounded-full"
							class:bg-zinc-100={isExploreRankingActive()}
							class:p-1={isExploreRankingActive()}
						>
							<a
								href="/portfolio"
								aria-current={isActive('/portfolio') ? 'page' : undefined}
								class={segmentLinkClass}
								class:bg-white={isActive('/portfolio')}
								class:text-ink={isActive('/portfolio')}
								class:text-muted={!isActive('/portfolio')}
								class:shadow-sm={isActive('/portfolio')}
							>
								{t('nav.explore')}
							</a>
							<a
								href="/ranking"
								aria-current={isActive('/ranking') ? 'page' : undefined}
								class={segmentLinkClass}
								class:bg-white={isActive('/ranking')}
								class:text-ink={isActive('/ranking')}
								class:text-muted={!isActive('/ranking')}
								class:shadow-sm={isActive('/ranking')}
							>
								{t('nav.ranking')}
							</a>
						</div>
					{/if}
					<a href="/login" class={`${linkClass} text-ink`}>{t('nav.login')}</a>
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
						{#if !isMainPage()}
							<a href="/ranking" class={menuLinkClass}>{t('nav.ranking')}</a>
						{/if}
						<a href="/bookmarks" class={menuLinkClass}>{t('nav.bookmarks')}</a>
						<a href="/notifications" class={menuLinkClass}>{t('nav.notifications')}</a>
					{:else}
						<a href="/portfolio" class={menuLinkClass}>{t('nav.explore')}</a>
						{#if !isMainPage()}
							<a href="/ranking" class={menuLinkClass}>{t('nav.ranking')}</a>
						{/if}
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
