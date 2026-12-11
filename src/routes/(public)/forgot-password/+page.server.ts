import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { db } from '#lib/server/db';
import { users } from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { issueToken } from '#lib/server/password-reset';
import { sendMail } from '#lib/server/mailer';
import { config } from '#lib/server/config';
import { createRateLimiter } from '#lib/server/rate-limit';

const emailLimiter = createRateLimiter({ max: 3, windowMs: 60 * 60 * 1000 });
const ipLimiter = createRateLimiter({ max: 10, windowMs: 60 * 60 * 1000 });

export const actions: Actions = {
	default: async ({ request, getClientAddress }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '')
			.trim()
			.toLowerCase();
		const emailAllowed = emailLimiter.hit(email);
		const ipAllowed = ipLimiter.hit(getClientAddress());
		if (!emailAllowed || !ipAllowed) {
			return fail(429, {
				resetMessage: 'Terlalu banyak permintaan. Coba lagi nanti.'
			});
		}
		const user = db.select().from(users).where(eq(users.email, email)).get();
		if (user?.isActive) {
			const token = issueToken(user.id, 'reset');
			try {
				await sendMail({
					to: user.email,
					subject: 'Reset password',
					text: `Gunakan tautan berikut untuk reset password:\n${config.origin}/reset-password/${token}\nJika Anda tidak meminta, abaikan email ini.`
				});
			} catch (cause) {
				console.error('Gagal mengirim email reset', cause);
			}
		}
		return {
			resetMessage: 'Jika email terdaftar, tautan reset telah dikirim.'
		};
	}
};
