<script lang="ts">
	import type { Status } from '#lib/constants';
	import { useT } from '#lib/i18n/context';

	let { status }: { status: Status } = $props();
	const t = useT();
	let styles = $derived(
		status === 'verified'
			? 'bg-brand-100 text-brand-700'
			: status === 'rejected'
				? 'bg-rejected-bg text-rejected-fg'
				: 'bg-pending-bg text-pending-fg'
	);
</script>

<span class={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}>
	{t(status === 'verified' ? 'status.verified' : status === 'rejected' ? 'status.rejected' : 'status.pending')}
</span>
