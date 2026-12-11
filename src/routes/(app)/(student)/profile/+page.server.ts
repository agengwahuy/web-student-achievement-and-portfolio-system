import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db';
import { documents, experiences, students, users } from '#lib/server/db/schema';
import { experienceSchema, profileSchema } from '#lib/validators';
import { deleteLocalFile, saveDocument, savePhoto } from '#lib/server/files';
import { desc, eq } from 'drizzle-orm';
import { requireStudent } from '#lib/server/guards';
import { deleteStudentAccount } from '#lib/server/queries/student';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.student) throw redirect(303, '/login');
	return {
		student: locals.student,
		experiences: db
			.select()
			.from(experiences)
			.where(eq(experiences.studentId, locals.student.id))
			.orderBy(desc(experiences.tanggalMulai), desc(experiences.id))
			.all()
	};
};

export const actions: Actions = {
	createExperience: async ({ request, locals }) => {
		if (!locals.student) throw redirect(303, '/login');
		const form = await request.formData();
		const parsed = experienceSchema.safeParse(Object.fromEntries(form));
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

		const certificate = form.get('certificate');
		if (certificate instanceof File && certificate.size > 0) {
			const saved = await saveDocument(certificate);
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
	deleteExperience: async ({ request, locals }) => {
		if (!locals.student) throw redirect(303, '/login');
		const id = Number((await request.formData()).get('id'));
		if (!Number.isInteger(id) || id < 1) throw error(400);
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
	},
	update: async ({ request, locals }) => {
		if (!locals.student) throw redirect(303, '/login');
		const form = await request.formData();
		const values = Object.fromEntries(form);
		const parsed = profileSchema.safeParse({
			...values,
			isPublic: String(values.isPublic ?? 'false')
		});
		if (!parsed.success) {
			return fail(400, { errors: parsed.error.flatten().fieldErrors, values });
		}

		const user = locals.user;
		if (!user) throw redirect(303, '/login');
		const duplicateEmail = db
			.select({ id: users.id })
			.from(users)
			.where(eq(users.email, parsed.data.email))
			.get();
		if (duplicateEmail && duplicateEmail.id !== user.id) {
			return fail(400, {
				errors: { email: ['Email sudah digunakan'] },
				values
			});
		}

		const studentId = locals.student.id;
		db.transaction((tx) => {
			tx.update(students)
				.set({
					nama: parsed.data.nama,
					programStudi: parsed.data.programStudi,
					fakultas: parsed.data.fakultas,
					email: parsed.data.email,
					noHp: parsed.data.noHp,
					angkatan: parsed.data.angkatan,
					headline: parsed.data.headline || null,
					bio: parsed.data.bio,
					linkedinUrl: parsed.data.linkedinUrl,
					isPublic: parsed.data.isPublic === 'true',
					updatedAt: new Date()
				})
				.where(eq(students.id, studentId))
				.run();
			tx.update(users)
				.set({ email: parsed.data.email })
				.where(eq(users.id, user.id))
				.run();
		});
		locals.student = {
			...locals.student,
			nama: parsed.data.nama,
			email: parsed.data.email,
			headline: parsed.data.headline || null,
			isPublic: parsed.data.isPublic === 'true'
		};
		return { success: true };
	},
	photo: async ({ request, locals }) => {
		if (!locals.student) throw redirect(303, '/login');
		const form = await request.formData();
		const file = form.get('foto');
		if (!(file instanceof File))
			return fail(400, { photoError: 'Pilih file foto.' });
		const saved = await savePhoto(file);
		if (!saved)
			return fail(400, {
				photoError: 'Gunakan JPG, PNG, atau WebP maksimal 2 MB.'
			});

		const oldPath = locals.student.fotoPath;
		try {
			db.update(students)
				.set({
					fotoPath: saved.path,
					updatedAt: new Date()
				})
				.where(eq(students.id, locals.student.id))
				.run();
		} catch (error) {
			await deleteLocalFile(saved.path);
			throw error;
		}
		await deleteLocalFile(oldPath);
		locals.student = { ...locals.student, fotoPath: saved.path };
		return { photoSuccess: true };
	},
	deleteAccount: async ({ locals, cookies }) => {
		const student = requireStudent(locals);
		const user = locals.user;
		if (!user) throw redirect(303, '/login');
		const deleted = deleteStudentAccount(student.id, user.id);
		if (!deleted) throw error(404);
		cookies.delete('session', { path: '/' });
		await Promise.all(deleted.filePaths.map(deleteLocalFile));
		throw redirect(303, '/');
	}
};
