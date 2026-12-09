import type { LayoutServerLoad } from './$types';
import { db } from '$lib/server/db';
import { notifications } from '$lib/server/db/schema';
import { and, eq, isNull } from 'drizzle-orm';

export const load: LayoutServerLoad = ({ locals }) => {
	let unreadCount = 0;
	if (locals.user) {
		unreadCount = db
			.select()
			.from(notifications)
			.where(
				and(
					eq(notifications.userId, locals.user.id),
					isNull(notifications.readAt)
				)
			)
			.all().length;
	}
	return {
		user: locals.user
			? {
					email: locals.user.email,
					role: locals.user.role,
					name: locals.student?.nama?.trim() || locals.user.email.split('@')[0] || 'User'
				}
			: null,
		unreadCount
	};
};
