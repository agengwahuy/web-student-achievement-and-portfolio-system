import { and, eq, gt, isNull } from 'drizzle-orm';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db';
import {
	activityLogs,
	passwordResets,
	sessions,
	users
} from '#lib/server/db/schema';
import { findValidToken } from '#lib/server/password-reset';
import { hashPassword } from '#lib/server/auth';

export const load: PageServerLoad = ({ params }) => ({
	valid: Boolean(findValidToken(params.token))
});

export const actions: Actions = {
	default: async ({ request, params }) => {
		const reset = findValidToken(params.token);
		if (!reset)
			return fail(400, {
				resetError: 'Tautan tidak valid atau sudah kedaluwarsa.'
			});
		const form = await request.formData();
		const password = String(form.get('password') ?? '');
		const confirm = String(form.get('confirm') ?? '');
		if (password.length < 8)
			return fail(400, { resetError: 'Password minimal 8 karakter.' });
		if (password !== confirm)
			return fail(400, { resetError: 'Konfirmasi password tidak cocok.' });
		const passwordHash = await hashPassword(password);
		const completed = db.transaction((tx) => {
			const now = Date.now();
			const claimed = tx
				.update(passwordResets)
				.set({ usedAt: now })
				.where(
					and(
						eq(passwordResets.id, reset.id),
						isNull(passwordResets.usedAt),
						gt(passwordResets.expiresAt, now)
					)
				)
				.run();
			if (claimed.changes !== 1) return false;
			const updated = tx
				.update(users)
				.set({ passwordHash })
				.where(and(eq(users.id, reset.userId), eq(users.isActive, true)))
				.run();
			if (updated.changes !== 1) return false;
			tx.delete(sessions).where(eq(sessions.userId, reset.userId)).run();
			tx.insert(activityLogs)
				.values({
					actorId: reset.userId,
					action: 'password_reset',
					entityType: 'user',
					entityId: String(reset.userId),
					createdAt: new Date()
				})
				.run();
			return true;
		});
		if (!completed)
			return fail(400, {
				resetError: 'Tautan tidak valid atau sudah kedaluwarsa.'
			});
		throw redirect(303, '/login');
	}
};
