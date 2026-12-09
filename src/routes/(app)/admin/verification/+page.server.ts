import { and, asc, desc, eq, or, sql, type AnyColumn } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { achievements, students } from '$lib/server/db/schema';
import { requireStaff } from '$lib/server/guards';
import { parseFlags } from '$lib/server/screening';

function escapeLike(value: string) {
	return value.replace(/[\\%_]/g, '\\$&');
}

function containsText(column: AnyColumn, value: string) {
	return sql`${column} LIKE ${`%${escapeLike(value)}%`} ESCAPE '\\'`;
}

function getCredentialHost(value: string | null) {
	if (!value) return null;
	try {
		return new URL(value).hostname;
	} catch {
		return null;
	}
}

export const load: PageServerLoad = ({ url, locals }) => {
	requireStaff(locals);
	const q = url.searchParams.get('q')?.trim() ?? '';
	const conditions = [eq(achievements.status, 'pending')];
	if (q) {
		const search = or(
			containsText(achievements.namaKegiatan, q),
			containsText(achievements.penyelenggara, q),
			containsText(students.nama, q),
			containsText(students.nim, q)
		);
		if (search) conditions.push(search);
	}
	const rows = db
		.select({ achievement: achievements, student: students })
		.from(achievements)
		.innerJoin(students, eq(achievements.studentId, students.id))
		.where(and(...conditions))
		.orderBy(
			desc(sql<number>`json_array_length(${achievements.flags})`),
			asc(achievements.createdAt)
		)
		.all()
		.map((row) => ({
			...row,
			flags: parseFlags(row.achievement.flags),
			credentialHost: getCredentialHost(row.achievement.credentialUrl)
		}));
	return { rows, q };
};
