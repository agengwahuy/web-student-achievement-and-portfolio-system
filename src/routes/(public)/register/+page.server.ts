import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { Actions } from './$types';
import { registerSchema } from '$lib/validators';
import { db, sqlite } from '$lib/server/db';
import { students, users } from '$lib/server/db/schema';
import { createSession, hashPassword } from '$lib/server/auth';

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const form = await request.formData();
		const values = Object.fromEntries(form);
		const parsed = registerSchema.safeParse(values);
		if (!parsed.success) {
			return fail(400, { errors: parsed.error.flatten().fieldErrors, values });
		}

		const existingEmail = db
			.select({ id: users.id })
			.from(users)
			.where(eq(users.email, parsed.data.email))
			.get();
		const existingNim = db
			.select({ id: students.id })
			.from(students)
			.where(eq(students.nim, parsed.data.nim))
			.get();
		if (existingEmail || existingNim) {
			return fail(400, {
				errors: {
					email: existingEmail ? ['Email sudah digunakan'] : undefined,
					nim: existingNim ? ['NIM sudah terdaftar'] : undefined
				},
				values
			});
		}

		const passwordHash = await hashPassword(parsed.data.password);
		let userId = 0;
		sqlite.transaction(() => {
			const result = sqlite
				.prepare(
					'INSERT INTO users (email, passwordHash, role, createdAt) VALUES (?, ?, ?, ?)'
				)
				.run(parsed.data.email, passwordHash, 'student', Date.now());
			userId = Number(result.lastInsertRowid);
			const now = Date.now();
			sqlite
				.prepare(
					`INSERT INTO students
				(userId, nama, nim, programStudi, fakultas, email, noHp, angkatan, bio, linkedinUrl, isPublic, createdAt, updatedAt)
				VALUES (?, ?, ?, ?, ?, ?, '', '', '', '', 0, ?, ?)`
				)
				.run(
					userId,
					parsed.data.nama,
					parsed.data.nim,
					parsed.data.programStudi,
					parsed.data.fakultas,
					parsed.data.email,
					now,
					now
				);
		})();

		const session = createSession(userId);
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
