import { error, redirect } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { db } from './db';
import { achievements } from './db/schema';

export function requireStudent(locals: App.Locals) {
	if (!locals.user) redirect(303, '/login');
	if (locals.user.role !== 'student' || !locals.student)
		error(403, 'Akses ditolak');
	return locals.student;
}

export function requireAdmin(locals: App.Locals) {
	if (!locals.user) redirect(303, '/login');
	if (locals.user.role !== 'admin') error(403, 'Akses ditolak');
	return locals.user;
}

export function requireVerifier(locals: App.Locals) {
	if (!locals.user) redirect(303, '/login');
	if (locals.user.role !== 'verifier') error(403, 'Akses ditolak');
	return locals.user;
}

export function requireStaff(locals: App.Locals) {
	if (!locals.user) redirect(303, '/login');
	if (locals.user.role === 'student') error(403, 'Akses ditolak');
	return locals.user;
}

export function getOwnedAchievement(studentId: number, id: number) {
	const achievement = db
		.select()
		.from(achievements)
		.where(and(eq(achievements.id, id), eq(achievements.studentId, studentId)))
		.get();
	if (!achievement) error(404, 'Prestasi tidak ditemukan');
	return achievement;
}
