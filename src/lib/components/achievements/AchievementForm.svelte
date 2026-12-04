<script lang="ts">
	import { enhance } from '$app/forms';
	import FormField from '$lib/components/ui/FormField.svelte';

	type Field =
		| 'namaKegiatan'
		| 'tingkat'
		| 'categoryId'
		| 'penyelenggara'
		| 'tanggalKegiatan'
		| 'peringkat'
		| 'deskripsi'
		| 'credentialUrl'
		| 'credentialId'
		| 'certificate'
		| 'declaration'
		| 'form';
	type Category = { id: number; nama: string };
	type Achievement = {
		namaKegiatan: string;
		tingkat: string;
		categoryId: number;
		penyelenggara: string;
		tanggalKegiatan: string;
		peringkat: string;
		deskripsi: string | null;
		credentialUrl: string | null;
		credentialId: string | null;
	};

	let {
		categories,
		achievement = null,
		errors,
		values,
		submitLabel,
		certificateRequired = true,
		includeDescription = true
	}: {
		categories: Category[];
		achievement?: Achievement | null;
		errors?: Partial<Record<Field, string[]>>;
		values?: Record<string, string | File>;
		submitLabel: string;
		certificateRequired?: boolean;
		includeDescription?: boolean;
	} = $props();

	function fieldValue(field: Field, fallback: string) {
		const value = values?.[field];
		return typeof value === 'string' ? value : fallback;
	}

	function fieldError(field: Field) {
		return errors?.[field]?.[0];
	}
</script>

<form method="POST" enctype="multipart/form-data" use:enhance class="mt-6 grid gap-5">
	<FormField label="Nama kegiatan" error={fieldError('namaKegiatan')}>
		<input
			name="namaKegiatan"
			value={fieldValue('namaKegiatan', achievement?.namaKegiatan ?? '')}
			class="rounded-md border border-zinc-300 px-3 py-2.5"
			required
		/>
	</FormField>
	<div class="grid gap-5 sm:grid-cols-2">
		<FormField label="Tingkat" error={fieldError('tingkat')}>
			<select
				name="tingkat"
				value={fieldValue('tingkat', achievement?.tingkat ?? 'campus')}
				class="rounded-md border border-zinc-300 px-3 py-2.5"
			>
				<option value="campus">Kampus</option>
				<option value="city">Kota/Kabupaten</option>
				<option value="province">Provinsi</option>
				<option value="national">Nasional</option>
				<option value="international">Internasional</option>
			</select>
		</FormField>
		<FormField label="Kategori" error={fieldError('categoryId')}>
			<select
				name="categoryId"
				value={fieldValue('categoryId', String(achievement?.categoryId ?? categories[0]?.id ?? ''))}
				class="rounded-md border border-zinc-300 px-3 py-2.5"
				required
			>
				{#each categories as category (category.id)}
					<option value={category.id}>{category.nama}</option>
				{/each}
			</select>
		</FormField>
		<FormField label="Penyelenggara" error={fieldError('penyelenggara')}>
			<input
				name="penyelenggara"
				value={fieldValue('penyelenggara', achievement?.penyelenggara ?? '')}
				class="rounded-md border border-zinc-300 px-3 py-2.5"
				required
			/>
		</FormField>
		<FormField label="Tanggal kegiatan" error={fieldError('tanggalKegiatan')}>
			<input
				name="tanggalKegiatan"
				type="date"
				value={fieldValue('tanggalKegiatan', achievement?.tanggalKegiatan ?? '')}
				class="rounded-md border border-zinc-300 px-3 py-2.5"
				required
			/>
		</FormField>
		<FormField label="Peringkat" error={fieldError('peringkat')}>
			<input
				name="peringkat"
				value={fieldValue('peringkat', achievement?.peringkat ?? '')}
				placeholder="Juara 1"
				class="rounded-md border border-zinc-300 px-3 py-2.5"
				required
			/>
		</FormField>
	</div>
	<FormField label="Tautan kredensial" error={fieldError('credentialUrl')}>
		<input
			name="credentialUrl"
			type="url"
			value={fieldValue('credentialUrl', achievement?.credentialUrl ?? '')}
			maxlength="500"
			placeholder="https://..."
			class="rounded-md border border-zinc-300 px-3 py-2.5"
			required
		/>
	</FormField>
	<FormField label="ID kredensial (opsional)" error={fieldError('credentialId')}>
		<input
			name="credentialId"
			value={fieldValue('credentialId', achievement?.credentialId ?? '')}
			maxlength="100"
			class="rounded-md border border-zinc-300 px-3 py-2.5"
		/>
	</FormField>
	<FormField label="Sertifikat atau piagam" error={fieldError('certificate')}>
		<input
			name="certificate"
			type="file"
			accept="application/pdf,image/jpeg,image/png,image/webp"
			required={certificateRequired}
			class="rounded-md border border-zinc-300 p-2"
		/>
		{#if achievement && !certificateRequired}
			<p class="text-xs font-normal text-zinc-600">Kosongkan jika tetap memakai sertifikat lama.</p>
		{/if}
	</FormField>
	<FormField label="Pernyataan keaslian" error={fieldError('declaration')}>
		<span class="flex items-start gap-2 font-normal">
			<input
				type="checkbox"
				name="declaration"
				checked={fieldValue('declaration', '') === 'on'}
				required
				class="mt-1 h-4 w-4"
			/>
			Saya menyatakan sertifikat dan tautan ini asli dan milik saya.
		</span>
	</FormField>
	{#if includeDescription}
		<FormField label="Deskripsi (opsional)" error={fieldError('deskripsi')}>
			<textarea
				name="deskripsi"
				rows="4"
				maxlength="2000"
				class="rounded-md border border-zinc-300 px-3 py-2.5"
			>{fieldValue('deskripsi', achievement?.deskripsi ?? '')}</textarea>
		</FormField>
	{/if}
	{#if errors?.form}
		<p class="text-sm font-semibold text-red-700">{errors.form[0]}</p>
	{/if}
	<button class="w-fit rounded-md bg-emerald-800 px-5 py-3 font-semibold text-white">
		{submitLabel}
	</button>
</form>
