import { error, fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { achievements, students } from '$lib/server/db/schema';

export const load: PageServerLoad = async ({ params }) => {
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
	updateNim: async ({ request, params }) => {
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
	}
};
