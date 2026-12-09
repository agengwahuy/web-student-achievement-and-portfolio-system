<script lang="ts">
	import type { Status } from '$lib/constants';
	import { useT } from '$lib/i18n/context';

	let { status }: { status: Status } = $props();
	const t = useT();
	let styles = $derived(
		status === 'verified'
			? 'bg-emerald-100 text-emerald-900'
			: status === 'rejected'
				? 'bg-red-100 text-red-900'
				: 'bg-amber-100 text-amber-900'
	);
</script>

<span class={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}>
	{t(status === 'verified' ? 'status.verified' : status === 'rejected' ? 'status.rejected' : 'status.pending')}
</span>
