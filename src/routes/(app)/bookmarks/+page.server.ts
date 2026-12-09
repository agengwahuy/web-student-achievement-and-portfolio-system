import { and, desc, eq } from 'drizzle-orm';
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { bookmarks, students } from '$lib/server/db/schema';

export const load: PageServerLoad = ({ locals, url }) => {
	if (!locals.user) throw redirect(303, '/login');
	const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
	const pageSize = 20;
	const rows = db
		.select({ bookmark: bookmarks, student: students })
		.from(bookmarks)
		.innerJoin(students, eq(bookmarks.studentId, students.id))
		.where(
			and(eq(bookmarks.userId, locals.user.id), eq(students.isPublic, true))
		)
		.orderBy(desc(bookmarks.createdAt))
		.limit(pageSize)
		.offset((page - 1) * pageSize)
		.all();
	return { rows, page };
};
