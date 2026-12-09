<script lang="ts">
	import AppHeader from '$lib/components/layout/AppHeader.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
</script>

<AppHeader user={data.user} unreadCount={data.unreadCount} />
<main>
	{@render children()}
</main>
