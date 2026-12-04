<script lang="ts">
	import { LABELS, type Status } from '$lib/constants';

	let { status }: { status: Status } = $props();
	let styles = $derived(
		status === 'verified'
			? 'bg-emerald-100 text-emerald-900'
			: status === 'rejected'
				? 'bg-red-100 text-red-900'
				: 'bg-amber-100 text-amber-900'
	);
</script>

<span class={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}>
	{LABELS.status[status]}
</span>
