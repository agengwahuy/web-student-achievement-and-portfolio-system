import { error } from '@sveltejs/kit';
import QRCode from 'qrcode';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { students } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { config } from '$lib/server/config';

export const GET: RequestHandler = async ({ params }) => {
	const student = db
		.select()
		.from(students)
		.where(eq(students.nim, params.nim))
		.get();
	if (!student?.isPublic) throw error(404);
	const url = `${config.origin}/portfolio/${encodeURIComponent(student.nim)}`;
	const svg = await QRCode.toString(url, {
		type: 'svg',
		margin: 1,
		errorCorrectionLevel: 'M'
	});
	return new Response(svg, {
		headers: {
			'Content-Type': 'image/svg+xml',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
