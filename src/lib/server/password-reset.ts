import { randomBytes } from 'node:crypto';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { db } from './db';
import { passwordResets } from './db/schema';
import { hashToken } from './auth';

const TTL_MS = { reset: 30 * 60_000, invite: 48 * 3_600_000 } as const;

export function issueToken(userId: number, purpose: keyof typeof TTL_MS) {
	const token = randomBytes(32).toString('base64url');
	db.transaction((tx) => {
		tx.update(passwordResets)
			.set({ usedAt: Date.now() })
			.where(
				and(eq(passwordResets.userId, userId), isNull(passwordResets.usedAt))
			)
			.run();
		tx.insert(passwordResets)
			.values({
				userId,
				tokenHash: hashToken(token),
				purpose,
				expiresAt: Date.now() + TTL_MS[purpose],
				createdAt: new Date()
			})
			.run();
	});
	return token;
}

export function findValidToken(token: string) {
	return (
		db
			.select()
			.from(passwordResets)
			.where(
				and(
					eq(passwordResets.tokenHash, hashToken(token)),
					isNull(passwordResets.usedAt),
					gt(passwordResets.expiresAt, Date.now())
				)
			)
			.get() ?? null
	);
}
