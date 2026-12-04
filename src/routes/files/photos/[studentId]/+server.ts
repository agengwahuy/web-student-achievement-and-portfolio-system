import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { students } from '$lib/server/db/schema';
import { streamLocalFile } from '$lib/server/files';
import { extname } from 'node:path';

export const GET: RequestHandler = async ({ params, locals }) => {
	const studentId = Number(params.studentId);
	if (!Number.isInteger(studentId)) throw error(404);
	const student = db
		.select()
		.from(students)
		.where(eq(students.id, studentId))
		.get();
	if (!student || !student.fotoPath) throw error(404);

	const isOwner = locals.student?.id === student.id;
	const isAdmin = locals.user?.role === 'admin';
	if (!student.isPublic && !isOwner && !isAdmin) throw error(404);

	const mime =
		extname(student.fotoPath).toLowerCase() === '.png'
			? 'image/png'
			: extname(student.fotoPath).toLowerCase() === '.webp'
				? 'image/webp'
				: 'image/jpeg';
	return new Response(streamLocalFile(student.fotoPath), {
		headers: {
			'Content-Type': mime,
			'Content-Disposition': 'inline',
			'X-Content-Type-Options': 'nosniff',
			'Cache-Control': 'private, max-age=300'
		}
	});
};
