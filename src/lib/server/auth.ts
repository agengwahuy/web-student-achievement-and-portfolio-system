import { randomBytes, createHash } from 'node:crypto';
import { hash, verify } from '@node-rs/argon2';
import { eq } from 'drizzle-orm';
import { db } from './db';
import { sessions } from './db/schema';

export async function hashPassword(password: string) {
	return hash(password);
}

export async function verifyPassword(passwordHash: string, password: string) {
	return verify(passwordHash, password);
}

export function createSessionToken() {
	return randomBytes(32).toString('base64url');
}

export function hashSessionToken(token: string) {
	return createHash('sha256').update(token).digest('hex');
}

export function hashToken(token: string) {
	return createHash('sha256').update(token).digest('hex');
}

export function createSession(userId: number) {
	const token = createSessionToken();
	const id = hashSessionToken(token);
	const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
	db.insert(sessions).values({ id, userId, expiresAt }).run();
	return { token, expiresAt };
}

export function deleteSession(token: string) {
	db.delete(sessions)
		.where(eq(sessions.id, hashSessionToken(token)))
		.run();
}
