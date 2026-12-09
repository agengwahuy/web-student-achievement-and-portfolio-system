<script lang="ts">
	import { enhance } from '$app/forms';
	import StatusBadge from '$lib/components/ui/StatusBadge.svelte';
	import { useT } from '$lib/i18n/context';
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
	const t = useT();
</script>

<main class="min-h-[100dvh] bg-zinc-50 px-4 py-10">
	<article class="mx-auto max-w-3xl rounded-lg border border-zinc-200 bg-white p-6">
		<div class="flex items-start justify-between gap-4 border-b border-zinc-200 pb-5">
			<div><StatusBadge status={data.achievement.status} /><h1 class="mt-1 text-3xl font-bold text-zinc-950">{data.achievement.namaKegiatan}</h1></div>
			{#if data.canEdit}<a href={`/achievements/${data.achievement.id}/edit`} class="rounded-md border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800">{t('achievement.edit')}</a>{/if}
		</div>
		<dl class="mt-6 grid gap-5 sm:grid-cols-2">
			<div><dt class="text-sm text-zinc-500">{t('achievement.level')}</dt><dd class="mt-1 font-semibold text-zinc-900">{data.achievement.tingkat}</dd></div>
			<div><dt class="text-sm text-zinc-500">{t('achievement.organizer')}</dt><dd class="mt-1 font-semibold text-zinc-900">{data.achievement.penyelenggara}</dd></div>
			<div><dt class="text-sm text-zinc-500">{t('achievement.date')}</dt><dd class="mt-1 font-semibold text-zinc-900">{data.achievement.tanggalKegiatan}</dd></div>
			<div><dt class="text-sm text-zinc-500">{t('achievement.rank')}</dt><dd class="mt-1 font-semibold text-zinc-900">{data.achievement.peringkat}</dd></div>
		</dl>
		{#if data.achievement.deskripsi}<p class="mt-6 whitespace-pre-line text-zinc-700">{data.achievement.deskripsi}</p>{/if}
		{#if data.achievement.catatanAdmin}<p class="mt-6 border-l-4 border-red-600 pl-4 text-sm text-zinc-700"><strong>{t('achievement.adminNote')}</strong> {data.achievement.catatanAdmin}</p>{/if}
		{#if data.canEdit}
			<form method="POST" action="?/saveStory" use:enhance class="mt-6 grid gap-3 border-t border-zinc-200 pt-5">
				<label for="deskripsi" class="font-bold text-zinc-950">{t('achievement.storyPrompt')}</label>
				<textarea id="deskripsi" name="deskripsi" rows="5" maxlength="2000" class="rounded-md border border-zinc-300 px-3 py-2">{form?.storyValue ?? data.achievement.deskripsi ?? ''}</textarea>
				{#if form?.storyErrors?.deskripsi}<p class="text-sm text-red-700">{form.storyErrors.deskripsi[0]}</p>{/if}
				{#if form?.storySuccess}<p class="text-sm text-emerald-800">{t('achievement.storySaved')}</p>{/if}
				<button class="w-fit rounded-md bg-emerald-800 px-4 py-2 text-sm font-semibold text-white">{t('achievement.saveStory')}</button>
			</form>
		{/if}
		<section class="mt-8 border-t border-zinc-200 pt-5">
			<h2 class="font-bold text-zinc-950">{t('achievement.documents')}</h2>
			{#if data.documents.length}
				<ul class="mt-3 divide-y divide-zinc-200">
					{#each data.documents as document (document.id)}
						<li class="flex items-center justify-between gap-4 py-3 text-sm">
							<a
								class="font-semibold text-emerald-800"
								href={`/files/documents/${document.id}`}
								target="_blank"
								rel="noopener noreferrer"
							>{document.namaAsli}</a>
							{#if data.canEdit && data.achievement.status !== 'verified'}
								<form method="POST" action="?/deleteDocument" use:enhance>
									<input type="hidden" name="documentId" value={document.id} />
									<button class="text-red-700 hover:underline">{t('profile.delete')}</button>
								</form>
							{/if}
						</li>
					{/each}
				</ul>
			{:else}
				<p class="mt-3 text-sm text-zinc-600">{t('achievement.noDocuments')}</p>
			{/if}
			{#if form?.documentError}
				<p class="mt-3 text-sm font-semibold text-red-700">{form.documentError}</p>
			{/if}
			{#if form?.documentSuccess}
				<p class="mt-3 text-sm text-emerald-800">{t('achievement.documentsUpdated')}</p>
			{/if}
			{#if data.achievement.status !== 'verified'}
				<form method="POST" action="?/uploadDocument" enctype="multipart/form-data" use:enhance class="mt-5 grid gap-3">
					<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('achievement.documentType')}
						<select name="jenis" class="rounded-md border border-zinc-300 px-3 py-2.5"><option value="certificate">{t('document.certificate')}</option><option value="award">{t('document.award')}</option><option value="statement_letter">{t('document.statement')}</option><option value="event_photo">{t('document.eventPhoto')}</option><option value="other">{t('document.other')}</option></select>
					</label>
					<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('achievement.file')}
						<input name="dokumen" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp" class="rounded-md border border-zinc-300 p-2" />
					</label>
					<button class="w-fit rounded-md bg-emerald-800 px-4 py-2 text-sm font-semibold text-white">{t('achievement.uploadDocuments')}</button>
				</form>
			{/if}
		</section>
		{#if data.achievement.status !== 'verified'}
			<form method="POST" action="?/delete" class="mt-8 border-t border-zinc-200 pt-5">
				<button class="rounded-md border border-red-300 px-4 py-2 text-sm font-semibold text-red-700">{t('achievement.delete')}</button>
			</form>
		{/if}
	</article>
</main>
