import { eq } from 'drizzle-orm';
import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { activityLogs, users } from '$lib/server/db/schema';
import { requireAdmin } from '$lib/server/guards';
import { issueToken } from '$lib/server/password-reset';
import { sendMail } from '$lib/server/mailer';
import { config } from '$lib/server/config';

export const load: PageServerLoad = ({ locals }) => {
	requireAdmin(locals);
	return { rows: db.select().from(users).all() };
};

export const actions: Actions = {
	invite: async ({ request, locals }) => {
		const admin = requireAdmin(locals);
		const form = await request.formData();
		const email = String(form.get('email') ?? '')
			.trim()
			.toLowerCase();
		const role = form.get('role');
		if (!email || (role !== 'verifier' && role !== 'admin')) {
			return fail(400, { userError: 'Email dan peran wajib valid.' });
		}
		const existing = db
			.select()
			.from(users)
			.where(eq(users.email, email))
			.get();
		if (existing) return fail(400, { userError: 'Email sudah terdaftar.' });
		const result = db.transaction((tx) => {
			const inserted = tx
				.insert(users)
				.values({
					email,
					passwordHash: 'INVITE_ONLY',
					role,
					isActive: true,
					createdAt: new Date()
				})
				.returning({ id: users.id })
				.get();
			tx.insert(activityLogs)
				.values({
					actorId: admin.id,
					action: 'user_created',
					entityType: 'user',
					entityId: String(inserted.id),
					createdAt: new Date()
				})
				.run();
			return inserted;
		});
		const token = issueToken(result.id, 'invite');
		void sendMail({
			to: email,
			subject: 'Undangan akun staf',
			text: `Atur password akun Anda melalui:\n${config.origin}/reset-password/${token}`
		}).catch((error) => console.error('Gagal mengirim undangan', error));
		return { userSuccess: true };
	}
};
