import { eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { achievements, users } from '$lib/server/db/schema';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) return {};
	if (locals.user.role === 'admin') {
		const pending = db
			.select()
			.from(achievements)
			.where(eq(achievements.status, 'pending'))
			.all().length;
		const totalMahasiswa = db
			.select()
			.from(users)
			.where(eq(users.role, 'student'))
			.all().length;
		return { role: 'admin', pending, totalMahasiswa };
	}
	const student = locals.student;
	if (!student)
		return {
			role: 'student',
			counts: { pending: 0, verified: 0, rejected: 0 },
			recent: []
		};
	const rows = db
		.select()
		.from(achievements)
		.where(eq(achievements.studentId, student.id))
		.all();
	return {
		role: 'student',
		counts: {
			pending: rows.filter((row) => row.status === 'pending').length,
			verified: rows.filter((row) => row.status === 'verified').length,
			rejected: rows.filter((row) => row.status === 'rejected').length
		},
		recent: rows
			.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
			.slice(0, 5)
	};
};
