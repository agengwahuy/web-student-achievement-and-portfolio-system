<script lang="ts">
	import { enhance } from '$app/forms';
	import { useT } from '#lib/i18n/context';
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
	const t = useT();
</script>

<main class="min-h-[100dvh] bg-zinc-50 px-4 py-10">
	<section class="mx-auto max-w-3xl">
		<h1 class="text-3xl font-bold text-zinc-950">{t('profile.heading')}</h1>
		<div class="mt-6 rounded-lg border border-zinc-200 bg-white p-6">
			<form method="POST" action="?/photo" enctype="multipart/form-data" use:enhance class="grid gap-3 sm:grid-cols-[8rem_1fr] sm:items-end">
				<div class="grid h-28 w-28 place-items-center overflow-hidden rounded-md border border-zinc-300 bg-zinc-100 text-sm text-zinc-500">
					{#if data.student.fotoPath}<img src={`/files/photos/${data.student.id}`} alt={`${t('profile.photo')}: ${data.student.nama}`} class="h-full w-full object-cover" />{:else}{t('profile.noPhoto')}{/if}
				</div>
				<div class="grid gap-2">
					<label class="text-sm font-semibold text-zinc-800" for="foto">{t('profile.photo')}</label>
					<input id="foto" name="foto" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" class="rounded-md border border-zinc-300 p-2" />
					<button class="w-fit rounded-md bg-emerald-800 px-4 py-2 text-sm font-semibold text-white">{t('profile.changePhoto')}</button>
					{#if form?.photoError}<p class="text-sm font-semibold text-red-700">{form.photoError}</p>{/if}
					{#if form?.photoSuccess}<p class="text-sm font-semibold text-emerald-800">{t('profile.photoSaved')}</p>{/if}
				</div>
			</form>
		</div>
		<form method="POST" action="?/update" use:enhance class="mt-6 grid gap-5 rounded-lg border border-zinc-200 bg-white p-6">
			<div class="grid gap-5 sm:grid-cols-2">
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.name')}
					<input name="nama" value={data.student.nama} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.nim')}
					<input value={data.student.nim} disabled class="rounded-md border border-zinc-200 bg-zinc-100 px-3 py-2.5 text-zinc-600" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.studyProgram')}
					<input name="programStudi" value={data.student.programStudi} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.faculty')}
					<input name="fakultas" value={data.student.fakultas} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.email')}
					<input name="email" type="email" value={data.student.email} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.phone')}
					<input name="noHp" value={data.student.noHp} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.cohort')}
					<input name="angkatan" value={data.student.angkatan} class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">LinkedIn
					<input name="linkedinUrl" value={data.student.linkedinUrl} placeholder="https://" class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
			</div>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.headline')}
				<input name="headline" value={data.student.headline ?? ''} maxlength="120" class="rounded-md border border-zinc-300 px-3 py-2.5" />
			</label>
			<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.bio')}
				<textarea name="bio" rows="4" maxlength="2000" class="rounded-md border border-zinc-300 px-3 py-2.5">{data.student.bio}</textarea>
			</label>
			<label class="flex items-center gap-3 text-sm font-semibold text-zinc-800">
				<input type="checkbox" name="isPublic" value="true" checked={data.student.isPublic} class="h-4 w-4" />
				{t('profile.publicPortfolio')}
			</label>
			<a href={`/portfolio/${data.student.nim}`} class="text-sm font-semibold text-emerald-800">
				{t('profile.viewPortfolio')}
			</a>
			{#if form?.success}<p class="text-sm font-semibold text-emerald-800">{t('profile.saved')}</p>{/if}
			<button class="w-fit rounded-md bg-emerald-800 px-5 py-3 font-semibold text-white">{t('profile.save')}</button>
		</form>

		<section id="experiences" class="mt-10">
			<h2 class="text-2xl font-bold text-zinc-950">{t('profile.experiences')}</h2>
			<form method="POST" action="?/createExperience" use:enhance enctype="multipart/form-data" class="mt-5 grid gap-4 rounded-lg border border-zinc-200 bg-white p-6 sm:grid-cols-2">
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.experienceType')}
					<select name="tipe" class="rounded-md border border-zinc-300 px-3 py-2.5">
						<option value="organization">{t('experience.organization')}</option>
						<option value="training">{t('experience.training')}</option>
						<option value="seminar">{t('experience.seminar')}</option>
						<option value="other">{t('experience.other')}</option>
					</select>
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.experienceName')}
					<input name="nama" class="rounded-md border border-zinc-300 px-3 py-2.5" required />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.role')}
					<input name="peran" class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.institution')}
					<input name="institusi" class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.startDate')}
					<input name="tanggalMulai" type="date" class="rounded-md border border-zinc-300 px-3 py-2.5" required />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800">{t('profile.endDate')}
					<input name="tanggalSelesai" type="date" class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				<label class="grid gap-2 text-sm font-semibold text-zinc-800 sm:col-span-2">{t('profile.certificate')}
					<input name="certificate" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" class="rounded-md border border-zinc-300 px-3 py-2.5" />
				</label>
				{#if form?.experienceError}<p class="text-sm font-semibold text-red-700 sm:col-span-2">{form.experienceError}</p>{/if}
				{#if form?.experienceSuccess}<p class="text-sm font-semibold text-emerald-800 sm:col-span-2">{t('profile.experienceAdded')}</p>{/if}
				<button class="w-fit rounded-md bg-emerald-800 px-5 py-3 font-semibold text-white">{t('profile.addExperience')}</button>
			</form>
			<div class="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
				{#each data.experiences as experience (experience.id)}
					<div class="flex flex-wrap items-center justify-between gap-4 px-5 py-5">
						<div>
							<h3 class="font-bold text-zinc-950">{experience.nama}</h3>
							<p class="mt-1 text-sm text-zinc-600">{experience.peran ? `${experience.peran}, ` : ''}{experience.institusi ?? ''}</p>
							<p class="mt-1 text-sm text-zinc-600">{experience.tanggalMulai} - {experience.tanggalSelesai ?? t('profile.currently')}</p>
						</div>
						<form method="POST" action="?/deleteExperience" use:enhance>
							<input type="hidden" name="id" value={experience.id} />
							<button class="text-sm font-semibold text-red-700">{t('profile.delete')}</button>
						</form>
					</div>
				{:else}
					<p class="px-5 py-8 text-zinc-600">{t('profile.emptyExperiences')}</p>
				{/each}
			</div>
		</section>
		<section class="mt-10 rounded-lg border border-red-200 bg-white p-6">
			<h2 class="text-xl font-bold text-red-800">Hapus akun</h2>
			<p class="mt-2 text-sm text-zinc-600">
				Akun, profil, prestasi, pengalaman, dan dokumen Anda akan dihapus permanen.
			</p>
			<form
				method="POST"
				action="?/deleteAccount"
				onsubmit={(event) => {
					if (!confirm('Hapus akun dan seluruh data Anda secara permanen?')) event.preventDefault();
				}}
				class="mt-4"
			>
				<button class="rounded-md border border-red-300 px-4 py-2 text-sm font-semibold text-red-700">
					Hapus akun saya
				</button>
			</form>
		</section>
	</section>
</main>
