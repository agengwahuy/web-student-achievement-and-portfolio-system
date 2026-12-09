<script lang="ts">
	import { page } from '$app/state';
	let redirectTo = $derived(`${page.url.pathname}${page.url.search}`);
</script>

<form
	method="POST"
	action="/lang"
	class="flex shrink-0 items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 p-0.5 text-xs font-bold"
	aria-label="Language"
>
	<input type="hidden" name="redirectTo" value={redirectTo} />
	<button
		name="lang"
		value="id"
		aria-pressed={page.data.lang === 'id'}
		class="rounded px-1.5 py-1 text-zinc-700 transition-colors hover:bg-white aria-pressed:bg-emerald-100 aria-pressed:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-800 sm:px-2"
		aria-label="Bahasa Indonesia"
	>
		ID
	</button>
	<button
		name="lang"
		value="en"
		aria-pressed={page.data.lang === 'en'}
		class="rounded px-1.5 py-1 text-zinc-700 transition-colors hover:bg-white aria-pressed:bg-emerald-100 aria-pressed:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-800 sm:px-2"
		aria-label="English"
	>
		EN
	</button>
</form>
