import { and, desc, eq } from 'drizzle-orm';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { notifications } from '$lib/server/db/schema';

export const load: PageServerLoad = ({ locals, url }) => {
	if (!locals.user) throw redirect(303, '/login');
	const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
	const pageSize = 20;
	const rows = db
		.select()
		.from(notifications)
		.where(eq(notifications.userId, locals.user.id))
		.orderBy(desc(notifications.createdAt))
		.limit(pageSize)
		.offset((page - 1) * pageSize)
		.all();
	return {
		rows: rows.map((row) => ({
			...row,
			params: row.params
				? (JSON.parse(row.params) as { title?: string; note?: string })
				: {}
		})),
		page
	};
};

export const actions: Actions = {
	read: async ({ request, locals }) => {
		if (!locals.user) throw redirect(303, '/login');
		const form = await request.formData();
		const id = Number(form.get('id'));
		if (!Number.isInteger(id)) return fail(400);
		db.update(notifications)
			.set({ readAt: new Date() })
			.where(
				and(eq(notifications.id, id), eq(notifications.userId, locals.user.id))
			)
			.run();
		const row = db
			.select()
			.from(notifications)
			.where(eq(notifications.id, id))
			.get();
		if (row?.achievementId)
			throw redirect(303, `/achievements/${row.achievementId}`);
		return { success: true };
	},
	readAll: async ({ locals }) => {
		if (!locals.user) throw redirect(303, '/login');
		db.update(notifications)
			.set({ readAt: new Date() })
			.where(eq(notifications.userId, locals.user.id))
			.run();
		return { success: true };
	}
};
