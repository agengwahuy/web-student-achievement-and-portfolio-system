import { error, fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { experiences } from '$lib/server/db/schema';
import { experienceSchema } from '$lib/validators';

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
		db.insert(experiences)
			.values({
				studentId: locals.student.id,
				tipe: parsed.data.tipe,
				nama: parsed.data.nama,
				peran: parsed.data.peran ?? null,
				institusi: parsed.data.institusi,
				tanggalMulai: parsed.data.tanggalMulai,
				tanggalSelesai: parsed.data.tanggalSelesai || null,
				deskripsi: null
			})
			.run();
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
		db.delete(experiences).where(eq(experiences.id, id)).run();
		return { experienceSuccess: true };
	}
};
