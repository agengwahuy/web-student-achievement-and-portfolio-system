<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<main class="min-h-[100dvh] bg-zinc-50 px-4 py-10">
	<div class="mx-auto max-w-5xl">
		<h1 class="text-3xl font-bold text-zinc-950">Data mahasiswa</h1>
		<form method="GET" class="mt-6 flex gap-3">
			<input name="q" value={data.q} aria-label="Cari nama atau NIM" class="w-full max-w-sm rounded-md border border-zinc-300 px-3 py-2" />
			<button class="rounded-md bg-emerald-800 px-4 py-2 text-sm font-semibold text-white">Cari</button>
		</form>
		<div class="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
			{#each data.rows as student}<a href={`/admin/students/${student.id}`} class="block px-5 py-5 hover:bg-zinc-50"><p class="font-bold text-zinc-950">{student.nama}</p><p class="mt-1 text-sm text-zinc-600">{student.nim} · {student.programStudi}</p></a>{:else}<p class="px-5 py-8 text-zinc-600">Tidak ada mahasiswa.</p>{/each}
		</div>
	</div>
</main>
