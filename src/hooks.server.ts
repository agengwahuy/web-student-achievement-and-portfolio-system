import { error, redirect } from '@sveltejs/kit';
import type { Handle, HandleServerError } from '@sveltejs/kit/hooks';
import { and, eq, gt } from 'drizzle-orm';
import { db } from '#lib/server/db';
import { sessions, students, users } from '#lib/server/db/schema';
import { hashSessionToken } from '#lib/server/auth';
import { detectLang } from '#lib/i18n';
import { startAccountCleanup } from '#lib/server/account-cleanup';

startAccountCleanup();

function guardRoute(routeId: string | null, locals: App.Locals) {
	if (!routeId) return;
	if (
		locals.user &&
		(routeId === '/(public)/login' || routeId === '/(public)/register')
	) {
		throw redirect(303, '/dashboard');
	}
	if (!routeId.startsWith('/(app)')) return;
	if (!locals.user) throw redirect(303, '/login');
	if (
		(routeId.startsWith('/(app)/admin/users') ||
			routeId.startsWith('/(app)/admin/students') ||
			routeId.startsWith('/(app)/admin/activity')) &&
		locals.user.role !== 'admin'
	) {
		throw error(403, 'Akses ditolak');
	}
	if (routeId.startsWith('/(app)/(staff)') && locals.user.role === 'student') {
		throw error(403, 'Akses ditolak');
	}
	if (
		(routeId === '/(app)/(student)' ||
			routeId.startsWith('/(app)/(student)/')) &&
		(locals.user.role !== 'student' || !locals.student)
	) {
		throw error(403, 'Akses ditolak');
	}
}

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = null;
	event.locals.student = null;
	event.locals.lang = detectLang(
		event.cookies.get('lang'),
		event.request.headers.get('accept-language')
	);

	const token = event.cookies.get('session');
	if (token) {
		const rows = await db
			.select()
			.from(sessions)
			.innerJoin(users, eq(sessions.userId, users.id))
			.leftJoin(students, eq(students.userId, users.id))
			.where(
				and(
					eq(sessions.id, hashSessionToken(token)),
					eq(users.isActive, true),
					gt(sessions.expiresAt, new Date())
				)
			)
			.limit(1);

		const row = rows[0];
		if (row) {
			event.locals.user = row.users;
			event.locals.student = row.students;
		} else {
			event.cookies.delete('session', { path: '/' });
		}
	}

	guardRoute(event.route.id, event.locals);
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', event.locals.lang)
	});
};

export const handleError: HandleServerError = ({
	error: cause,
	event,
	kind
}) => {
	if (kind !== 'unknown') return;
	console.error('Unhandled server error', event.url.pathname, cause);
	return { message: 'Terjadi kesalahan pada server.' };
};
