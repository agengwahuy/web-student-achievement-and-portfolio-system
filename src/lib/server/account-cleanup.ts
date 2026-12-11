import { and, eq, lt } from 'drizzle-orm';
import { db } from './db';
import { users } from './db/schema';

export const DEACTIVATION_GRACE_MS = 5 * 24 * 60 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

export function purgeDeactivatedUsers(now = Date.now()) {
	const cutoff = new Date(now - DEACTIVATION_GRACE_MS);
	return db
		.delete(users)
		.where(and(eq(users.isActive, false), lt(users.deactivatedAt, cutoff)))
		.run().changes;
}

export function startAccountCleanup() {
	const run = () => {
		try {
			purgeDeactivatedUsers();
		} catch (cause) {
			console.error('Gagal menghapus akun yang telah dinonaktifkan', cause);
		}
	};

	run();
	const timer = setInterval(run, CLEANUP_INTERVAL_MS);
	timer.unref();
}
