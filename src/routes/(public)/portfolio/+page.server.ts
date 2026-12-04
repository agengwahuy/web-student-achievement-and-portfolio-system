import { and, asc, count, eq, or, sql } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { achievements, students } from '$lib/server/db/schema';

const PAGE_SIZE = 12;

function escapeLike(value: string) {
	return value.replace(/[\\%_]/g, '\\$&');
}

export const load: PageServerLoad = ({ url }) => {
	const q = url.searchParams.get('q')?.trim() ?? '';
	const requestedPage = Number(url.searchParams.get('page') ?? 1);
	const page =
		Number.isSafeInteger(requestedPage) && requestedPage > 0
			? requestedPage
			: 1;
	const search = q
		? or(
				sql`${students.nama} LIKE ${`%${escapeLike(q)}%`} ESCAPE '\\'`,
				sql`${students.nim} LIKE ${`%${escapeLike(q)}%`} ESCAPE '\\'`,
				sql`${students.programStudi} LIKE ${`%${escapeLike(q)}%`} ESCAPE '\\'`
			)
		: undefined;
	const where = and(eq(students.isPublic, true), search);
	const total =
		db.select({ value: count() }).from(students).where(where).get()?.value ?? 0;
	const rows = db
		.select({
			id: students.id,
			nim: students.nim,
			nama: students.nama,
			headline: students.headline,
			programStudi: students.programStudi,
			fakultas: students.fakultas,
			fotoPath: students.fotoPath,
			achievementCount: count(achievements.id)
		})
		.from(students)
		.leftJoin(
			achievements,
			and(
				eq(achievements.studentId, students.id),
				eq(achievements.status, 'verified')
			)
		)
		.where(where)
		.groupBy(students.id)
		.orderBy(asc(students.nama))
		.limit(PAGE_SIZE)
		.offset((page - 1) * PAGE_SIZE)
		.all();

	return {
		rows,
		q,
		page,
		pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
		total
	};
};
