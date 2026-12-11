import { and, count, eq, isNull, ne } from 'drizzle-orm';
import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { config } from '#lib/server/config';
import { db } from '#lib/server/db';
import {
	activityLogs,
	passwordResets,
	sessions,
	users
} from '#lib/server/db/schema';
import { requireAdmin } from '#lib/server/guards';
import { sendMail } from '#lib/server/mailer';
import { issueToken } from '#lib/server/password-reset';
import { DEACTIVATION_GRACE_MS } from '#lib/server/account-cleanup';

function getUserId(form: FormData) {
	const userId = Number(form.get('userId'));
	return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
}

function sendInvite(email: string, token: string) {
	return sendMail({
		to: email,
		subject: 'Undangan akun staf',
		text: `Atur password akun Anda melalui:\n${config.origin}/reset-password/${token}`
	});
}

export const load: PageServerLoad = ({ locals }) => {
	requireAdmin(locals);
	const rows = db
		.select({
			id: users.id,
			email: users.email,
			role: users.role,
			isActive: users.isActive,
			deactivatedAt: users.deactivatedAt
		})
		.from(users)
		.all()
		.map((user) => {
			const invitation = db
				.select({ id: passwordResets.id })
				.from(passwordResets)
				.where(
					and(
						eq(passwordResets.userId, user.id),
						eq(passwordResets.purpose, 'invite'),
						isNull(passwordResets.usedAt)
					)
				)
				.get();
			return {
				...user,
				isSelf: user.id === locals.user?.id,
				canResendInvite: user.isActive && Boolean(invitation),
				deleteAt: user.deactivatedAt
					? new Date(
							user.deactivatedAt.getTime() + DEACTIVATION_GRACE_MS
						).toISOString()
					: null
			};
		});
	return { rows };
};

export const actions: Actions = {
	assignRole: async ({ request, locals }) => {
		const admin = requireAdmin(locals);
		const form = await request.formData();
		const email = String(form.get('email') ?? '')
			.trim()
			.toLowerCase();
		const role = form.get('role');
		if (
			!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
			(role !== 'verifier' && role !== 'admin')
		) {
			return fail(400, { userError: 'Email dan peran wajib valid.' });
		}
		const result = db.transaction((tx) => {
			const target = tx
				.select({ id: users.id, role: users.role })
				.from(users)
				.where(eq(users.email, email))
				.get();
			if (!target) return 'not-found';
			if (target.role !== 'student') return 'not-student';
			tx.update(users).set({ role }).where(eq(users.id, target.id)).run();
			tx.insert(activityLogs)
				.values({
					actorId: admin.id,
					action: 'user_role_changed',
					entityType: 'user',
					entityId: String(target.id),
					meta: JSON.stringify({ from: 'student', to: role }),
					createdAt: new Date()
				})
				.run();
			return 'updated';
		});
		if (result === 'not-found')
			return fail(400, {
				userError: 'Email belum terdaftar di aplikasi.'
			});
		if (result === 'not-student')
			return fail(400, {
				userError: 'Akun ini sudah memiliki peran staf.'
			});
		return { userSuccess: 'Peran akun diperbarui.' };
	},
	resendInvite: async ({ request, locals }) => {
		requireAdmin(locals);
		const userId = getUserId(await request.formData());
		if (userId === null) return fail(400, { userError: 'Akun tidak valid.' });
		const target = db.select().from(users).where(eq(users.id, userId)).get();
		if (!target) error(404, 'Akun tidak ditemukan');
		if (
			target.role === 'student' ||
			target.passwordHash !== 'INVITE_ONLY' ||
			!target.isActive
		) {
			return fail(400, {
				userError: 'Undangan akun ini tidak dapat dikirim ulang.'
			});
		}
		const invitation = db
			.select({ id: passwordResets.id })
			.from(passwordResets)
			.where(
				and(
					eq(passwordResets.userId, userId),
					eq(passwordResets.purpose, 'invite'),
					isNull(passwordResets.usedAt)
				)
			)
			.get();
		if (!invitation)
			return fail(400, {
				userError: 'Undangan akun ini tidak dapat dikirim ulang.'
			});
		const token = issueToken(target.id, 'invite');
		try {
			await sendInvite(target.email, token);
		} catch (cause) {
			console.error('Gagal mengirim undangan ulang', cause);
			return fail(502, {
				userError: 'Email gagal dikirim. Coba kirim ulang undangan.'
			});
		}
		return { userSuccess: 'Undangan dikirim ulang.' };
	},
	changeRole: async ({ request, locals }) => {
		const admin = requireAdmin(locals);
		const form = await request.formData();
		const userId = getUserId(form);
		const role = form.get('role');
		if (userId === null || (role !== 'verifier' && role !== 'admin')) {
			return fail(400, { userError: 'Akun atau peran tidak valid.' });
		}
		if (admin.id === userId)
			return fail(400, {
				userError: 'Anda tidak dapat mengubah peran sendiri.'
			});

		const result = db.transaction((tx) => {
			const target = tx.select().from(users).where(eq(users.id, userId)).get();
			if (!target) return 'not-found';
			if (target.role === 'student') return 'student';
			if (target.role === role) return 'unchanged';
			if (target.role === 'admin' && target.isActive && role !== 'admin') {
				const activeAdmins =
					tx
						.select({ total: count() })
						.from(users)
						.where(
							and(
								eq(users.role, 'admin'),
								eq(users.isActive, true),
								ne(users.id, target.id)
							)
						)
						.get()?.total ?? 0;
				if (activeAdmins === 0) return 'last-admin';
			}
			tx.update(users).set({ role }).where(eq(users.id, userId)).run();
			tx.insert(activityLogs)
				.values({
					actorId: admin.id,
					action: 'user_role_changed',
					entityType: 'user',
					entityId: String(userId),
					meta: JSON.stringify({ from: target.role, to: role }),
					createdAt: new Date()
				})
				.run();
			return 'updated';
		});
		if (result === 'not-found') error(404, 'Akun tidak ditemukan');
		if (result === 'student')
			return fail(400, { userError: 'Peran mahasiswa tidak dapat diubah.' });
		if (result === 'last-admin')
			return fail(400, {
				userError: 'Admin aktif terakhir tidak dapat diturunkan.'
			});
		if (result === 'unchanged')
			return { userSuccess: 'Peran akun tidak berubah.' };
		return { userSuccess: 'Peran akun diperbarui.' };
	},
	setActive: async ({ request, locals }) => {
		const admin = requireAdmin(locals);
		const form = await request.formData();
		const userId = getUserId(form);
		const activeValue = form.get('active');
		if (
			userId === null ||
			(activeValue !== 'true' && activeValue !== 'false')
		) {
			return fail(400, { userError: 'Akun atau status tidak valid.' });
		}
		const isActive = activeValue === 'true';
		if (admin.id === userId)
			return fail(400, {
				userError: 'Anda tidak dapat mengubah status akun sendiri.'
			});

		const result = db.transaction((tx) => {
			const target = tx.select().from(users).where(eq(users.id, userId)).get();
			if (!target) return 'not-found';
			if (target.role === 'admin' && target.isActive && !isActive) {
				const activeAdmins =
					tx
						.select({ total: count() })
						.from(users)
						.where(
							and(
								eq(users.role, 'admin'),
								eq(users.isActive, true),
								ne(users.id, target.id)
							)
						)
						.get()?.total ?? 0;
				if (activeAdmins === 0) return 'last-admin';
			}
			if (target.isActive === isActive) return 'unchanged';
			tx.update(users)
				.set({
					isActive,
					deactivatedAt: isActive ? null : new Date()
				})
				.where(eq(users.id, userId))
				.run();
			if (!isActive)
				tx.delete(sessions).where(eq(sessions.userId, userId)).run();
			tx.insert(activityLogs)
				.values({
					actorId: admin.id,
					action: isActive ? 'user_activated' : 'user_deactivated',
					entityType: 'user',
					entityId: String(userId),
					meta: JSON.stringify({
						isActive: { from: target.isActive, to: isActive }
					}),
					createdAt: new Date()
				})
				.run();
			return 'updated';
		});
		if (result === 'not-found') error(404, 'Akun tidak ditemukan');
		if (result === 'last-admin')
			return fail(400, {
				userError: 'Admin aktif terakhir tidak dapat dinonaktifkan.'
			});
		if (result === 'unchanged')
			return { userSuccess: 'Status akun tidak berubah.' };
		return {
			userSuccess: isActive ? 'Akun diaktifkan.' : 'Akun dinonaktifkan.'
		};
	}
};
