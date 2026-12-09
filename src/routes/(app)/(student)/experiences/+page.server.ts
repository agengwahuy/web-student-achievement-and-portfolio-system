import { error, fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { documents, experiences } from '$lib/server/db/schema';
import { experienceSchema } from '$lib/validators';
import { deleteLocalFile, saveDocument } from '$lib/server/files';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.student) return { experiences: [] };
	const rows = db
		.select()
		.from(experiences)
		.where(eq(experiences.studentId, locals.student.id))
		.all();
	return { experiences: rows };
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		if (!locals.student) throw redirect(303, '/login');
		const form = await request.formData();
		const values = Object.fromEntries(form);
		const parsed = experienceSchema.safeParse(values);
		if (!parsed.success)
			return fail(400, { experienceError: 'Periksa isian pengalaman.' });
		if (
			parsed.data.tanggalSelesai &&
			parsed.data.tanggalSelesai < parsed.data.tanggalMulai
		) {
			return fail(400, {
				experienceError: 'Tanggal selesai tidak boleh sebelum tanggal mulai.'
			});
		}
		const inserted = db
			.insert(experiences)
			.values({
				studentId: locals.student.id,
				tipe: parsed.data.tipe,
				nama: parsed.data.nama,
				peran: parsed.data.peran ?? null,
				institusi: parsed.data.institusi || null,
				tanggalMulai: parsed.data.tanggalMulai,
				tanggalSelesai: parsed.data.tanggalSelesai || null,
				deskripsi: null
			})
			.returning({ id: experiences.id })
			.get();
		const file = form.get('certificate');
		if (file instanceof File && file.size > 0) {
			const saved = await saveDocument(file);
			if (!saved) {
				db.delete(experiences).where(eq(experiences.id, inserted.id)).run();
				return fail(400, {
					experienceError: 'Sertifikat harus PDF/JPG/PNG/WebP maksimal 5 MB.'
				});
			}
			db.insert(documents)
				.values({
					experienceId: inserted.id,
					achievementId: null,
					jenis: 'participation_certificate',
					namaAsli: saved.originalName,
					pathTersimpan: saved.path,
					mime: saved.mime,
					ukuran: saved.size,
					sha256: saved.sha256,
					isPublic: false,
					createdAt: new Date()
				})
				.run();
		}
		return { experienceSuccess: true };
	},
	delete: async ({ request, locals }) => {
		if (!locals.student) throw redirect(303, '/login');
		const id = Number((await request.formData()).get('id'));
		const existing = db
			.select()
			.from(experiences)
			.where(eq(experiences.id, id))
			.get();
		if (!existing) throw error(404);
		if (existing.studentId !== locals.student.id) throw error(403);
		const files = db
			.select()
			.from(documents)
			.where(eq(documents.experienceId, id))
			.all();
		db.delete(experiences).where(eq(experiences.id, id)).run();
		await Promise.all(files.map((file) => deleteLocalFile(file.pathTersimpan)));
		return { experienceSuccess: true };
	}
};
