import { like, or } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { students } from '$lib/server/db/schema';

export const load: PageServerLoad = async ({ url }) => {
	const q = url.searchParams.get('q')?.trim() ?? '';
	const escaped = q.replace(/[\\%_]/g, '\\$&');
	const rows = escaped
		? db
				.select()
				.from(students)
				.where(
					or(
						like(students.nama, `%${escaped}%`),
						like(students.nim, `%${escaped}%`)
					)
				)
				.all()
		: db.select().from(students).all();
	return { rows, q };
};
