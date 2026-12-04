<script lang="ts">
	import PublicHeader from '$lib/components/layout/PublicHeader.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
</script>

<PublicHeader user={data.user} />
<main>
	{@render children()}
</main>
