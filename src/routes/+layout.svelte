<script lang="ts">
	import './layout.css';
	import type { LayoutProps } from './$types';
	import { provideLang } from '$lib/i18n/context';

	let { children, data }: LayoutProps = $props();
	provideLang(() => data.lang);
</script>

{@render children()}
