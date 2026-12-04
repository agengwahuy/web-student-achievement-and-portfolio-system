<script lang="ts">
	import type { Snippet } from 'svelte';

	let { label, error, children }: { label: string; error?: string; children: Snippet } =
		$props();
</script>

<label class="grid gap-2 text-sm font-semibold text-zinc-800">
	<span>{label}</span>
	{@render children()}
	{#if error}
		<span class="font-normal text-red-700">{error}</span>
	{/if}
</label>
