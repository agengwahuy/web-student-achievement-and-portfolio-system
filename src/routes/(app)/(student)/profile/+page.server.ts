import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { students, users } from '$lib/server/db/schema';
import { profileSchema } from '$lib/validators';
import { deleteLocalFile, savePhoto } from '$lib/server/files';
import { eq } from 'drizzle-orm';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.student) throw redirect(303, '/login');
	return { student: locals.student };
};

export const actions: Actions = {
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
	}
};
