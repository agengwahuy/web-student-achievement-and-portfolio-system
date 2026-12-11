import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { Actions } from './$types';
import { loginSchema } from '#lib/validators';
import { db } from '#lib/server/db';
import { users } from '#lib/server/db/schema';
import { createSession, verifyPassword } from '#lib/server/auth';
import { createRateLimiter } from '#lib/server/rate-limit';

const loginLimiter = createRateLimiter({ max: 5, windowMs: 10 * 60 * 1000 });

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const form = await request.formData();
		const values = Object.fromEntries(form);
		const parsed = loginSchema.safeParse(values);
		if (!parsed.success) {
			return fail(400, {
				error: 'Email atau password salah',
				values: { email: String(values.email ?? '') }
			});
		}

		if (!loginLimiter.hit(parsed.data.email)) {
			return fail(429, {
				error: 'Email atau password salah',
				values: { email: parsed.data.email }
			});
		}

		const user = db
			.select()
			.from(users)
			.where(eq(users.email, parsed.data.email))
			.get();
		const valid =
			user && user.passwordHash !== 'INVITE_ONLY'
				? await verifyPassword(user.passwordHash, parsed.data.password)
				: false;
		if (!valid || !user) {
			return fail(400, {
				error: 'Email atau password salah',
				values: { email: parsed.data.email }
			});
		}
		if (!user.isActive) {
			return fail(403, {
				error: 'Akun dinonaktifkan, hubungi admin',
				values: { email: parsed.data.email }
			});
		}

		loginLimiter.reset(parsed.data.email);
		const session = createSession(user.id);
		cookies.set('session', session.token, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: process.env.NODE_ENV === 'production',
			expires: session.expiresAt
		});
		throw redirect(303, '/dashboard');
	}
};
