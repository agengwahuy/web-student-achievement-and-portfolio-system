import { error, fail, redirect } from '@sveltejs/kit';
import { and, count, eq, or } from 'drizzle-orm';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { achievements, documents } from '$lib/server/db/schema';
import {
	deleteLocalFile,
	inspectDocument,
	storeDocument
} from '$lib/server/files';
import { DOCUMENT_KINDS } from '$lib/constants';
import { updateAchievementStory } from '$lib/server/queries/submission';
import { getOwnedAchievement, requireStudent } from '$lib/server/guards';

export const load: PageServerLoad = async ({ params, locals }) => {
	const id = Number(params.id);
	if (!locals.user || !locals.student) throw redirect(303, '/login');
	const achievement = db
		.select()
		.from(achievements)
		.where(eq(achievements.id, id))
		.get();
	if (!achievement) throw error(404);
	if (
		locals.user.role !== 'admin' &&
		achievement.studentId !== locals.student.id
	)
		throw error(404);
	const files = db
		.select()
		.from(documents)
		.where(eq(documents.achievementId, id))
		.all();
	return {
		achievement,
		documents: files,
		canEdit: locals.user.role !== 'admin'
	};
};

export const actions: Actions = {
	delete: async ({ params, locals }) => {
		if (!locals.user || !locals.student) throw redirect(303, '/login');
		const id = Number(params.id);
		const achievement = db
			.select()
			.from(achievements)
			.where(eq(achievements.id, id))
			.get();
		if (!achievement) throw error(404);
		if (
			achievement.studentId !== locals.student.id &&
			locals.user.role !== 'admin'
		)
			throw error(404);
		if (achievement.status === 'verified' && locals.user.role !== 'admin')
			throw error(403, 'Prestasi terverifikasi tidak dapat dihapus');
		const files = db
			.select()
			.from(documents)
			.where(eq(documents.achievementId, id))
			.all();
		db.delete(achievements).where(eq(achievements.id, id)).run();
		for (const file of files) await deleteLocalFile(file.pathTersimpan);
		throw redirect(303, '/achievements');
	},
	uploadDocument: async ({ request, params, locals }) => {
		const student = requireStudent(locals);
		const id = Number(params.id);
		const achievement = getOwnedAchievement(student.id, id);
		if (achievement.status === 'verified')
			throw error(403, 'Prestasi terverifikasi tidak menerima dokumen baru');

		const existingCount = db
			.select()
			.from(documents)
			.where(eq(documents.achievementId, id))
			.all().length;
		const form = await request.formData();
		const kinds = form.getAll('jenis');
		const files = form
			.getAll('dokumen')
			.filter((item): item is File => item instanceof File);
		if (!files.length) {
			return fail(400, { documentError: 'Pilih setidaknya satu dokumen.' });
		}
		if (existingCount + files.length > 10)
			return fail(400, { documentError: 'Maksimal 10 dokumen per prestasi.' });

		const kind = DOCUMENT_KINDS.find((value) => value === kinds[0]);
		if (!kind) {
			return fail(400, { documentError: 'Pilih jenis dokumen yang tersedia.' });
		}
		const preparedFiles = [];
		for (const file of files) {
			const prepared = await inspectDocument(file);
			if (!prepared)
				return fail(400, {
					documentError:
						'Dokumen tidak valid. Gunakan PDF, JPG, PNG, atau WebP maksimal 5 MB.'
				});
			preparedFiles.push(prepared);
		}
		const savedFiles: Awaited<ReturnType<typeof storeDocument>>[] = [];
		try {
			for (const prepared of preparedFiles) {
				savedFiles.push(await storeDocument(prepared));
			}
			db.transaction((tx) => {
				const createdAt = new Date();
				tx.insert(documents)
					.values(
						savedFiles.map((saved) => ({
							achievementId: id,
							jenis: kind,
							namaAsli: saved.originalName,
							pathTersimpan: saved.path,
							mime: saved.mime,
							ukuran: saved.size,
							sha256: saved.sha256,
							createdAt
						}))
					)
					.run();
			});
		} catch (cause) {
			for (const saved of savedFiles) {
				await deleteLocalFile(saved.path);
			}
			throw cause;
		}
		return { documentSuccess: true };
	},
	deleteDocument: async ({ request, params, locals }) => {
		const student = requireStudent(locals);
		const achievementId = Number(params.id);
		const achievement = getOwnedAchievement(student.id, achievementId);
		if (achievement.status === 'verified') {
			throw error(403, 'Dokumen prestasi terverifikasi tidak dapat dihapus');
		}
		const form = await request.formData();
		const documentId = Number(form.get('documentId'));
		const result = db.transaction((tx) => {
			const document = tx
				.select()
				.from(documents)
				.where(
					and(
						eq(documents.id, documentId),
						eq(documents.achievementId, achievementId)
					)
				)
				.get();
			if (!document) return { status: 'missing' as const };
			if (document.jenis === 'certificate' || document.jenis === 'award') {
				const certificateCount = tx
					.select({ value: count() })
					.from(documents)
					.where(
						and(
							eq(documents.achievementId, achievementId),
							or(
								eq(documents.jenis, 'certificate'),
								eq(documents.jenis, 'award')
							)
						)
					)
					.get()?.value;
				if (certificateCount === undefined || certificateCount <= 1) {
					return { status: 'last-certificate' as const };
				}
			}
			tx.delete(documents).where(eq(documents.id, documentId)).run();
			return { status: 'deleted' as const, path: document.pathTersimpan };
		});
		if (result.status === 'missing') throw error(404);
		if (result.status === 'last-certificate') {
			return fail(400, {
				documentError: 'Sertifikat atau piagam terakhir tidak dapat dihapus.'
			});
		}
		await deleteLocalFile(result.path);
		return { documentSuccess: true };
	},
	saveStory: async ({ request, params, locals }) => {
		const student = requireStudent(locals);
		const id = Number(params.id);
		const form = await request.formData();
		const rawDescription = form.get('deskripsi');
		const description =
			typeof rawDescription === 'string' ? rawDescription : '';
		const result = updateAchievementStory(student, id, description);
		if (!result.ok) {
			return fail(400, {
				storyErrors: result.errors,
				storyValue: description
			});
		}
		return { storySuccess: true };
	}
};
