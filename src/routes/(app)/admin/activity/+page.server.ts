import { desc, eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '#lib/server/db';
import { activityLogs, users } from '#lib/server/db/schema';
import { requireAdmin } from '#lib/server/guards';

export const load: PageServerLoad = ({ locals }) => {
	requireAdmin(locals);
	const rows = db
		.select({
			id: activityLogs.id,
			action: activityLogs.action,
			entityType: activityLogs.entityType,
			entityId: activityLogs.entityId,
			meta: activityLogs.meta,
			createdAt: activityLogs.createdAt,
			actorEmail: users.email
		})
		.from(activityLogs)
		.leftJoin(users, eq(activityLogs.actorId, users.id))
		.orderBy(desc(activityLogs.createdAt))
		.limit(100)
		.all();
	return { rows };
};
