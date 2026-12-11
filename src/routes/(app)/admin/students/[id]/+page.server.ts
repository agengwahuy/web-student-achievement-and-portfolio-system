import { error, fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db';
import { achievements, students } from '#lib/server/db/schema';
import { requireAdmin } from '#lib/server/guards';
import { deleteStudentAccount } from '#lib/server/queries/student';
import { deleteLocalFile } from '#lib/server/files';

export const load: PageServerLoad = async ({ params, locals }) => {
	requireAdmin(locals);
	const id = Number(params.id);
	const student = db.select().from(students).where(eq(students.id, id)).get();
	if (!student) throw error(404);
	const rows = db
		.select()
		.from(achievements)
		.where(eq(achievements.studentId, id))
		.all();
	return { student, achievements: rows };
};

export const actions: Actions = {
	updateNim: async ({ request, params, locals }) => {
		requireAdmin(locals);
		const nim = String((await request.formData()).get('nim') ?? '').trim();
		if (!/^\d{8,15}$/.test(nim))
			return fail(400, { nimError: 'NIM harus 8-15 digit.' });
		const id = Number(params.id);
		const duplicate = db
			.select()
			.from(students)
			.where(eq(students.nim, nim))
			.get();
		if (duplicate && duplicate.id !== id)
			return fail(400, { nimError: 'NIM sudah digunakan.' });
		db.update(students)
			.set({ nim, updatedAt: new Date() })
			.where(eq(students.id, id))
			.run();
		throw redirect(303, `/admin/students/${id}`);
	},
	deleteStudent: async ({ params, locals }) => {
		const admin = requireAdmin(locals);
		const id = Number(params.id);
		if (!Number.isSafeInteger(id) || id < 1) error(404);
		const deleted = deleteStudentAccount(id, admin.id);
		if (!deleted) error(404);
		await Promise.all(deleted.filePaths.map(deleteLocalFile));
		throw redirect(303, '/admin/students');
	}
};
