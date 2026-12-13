<script lang="ts">
	import type { Snippet } from 'svelte';

	let { label, error, children }: { label: string; error?: string; children: Snippet } =
		$props();
</script>

<label class="grid gap-2 text-sm font-semibold text-ink">
	<span>{label}</span>
	{@render children()}
	{#if error}
		<span class="font-normal text-rejected-fg">{error}</span>
	{/if}
</label>
