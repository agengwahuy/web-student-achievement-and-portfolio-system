import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import {
	achievements,
	categories,
	experiences,
	students
} from '$lib/server/db/schema';
import { and, eq } from 'drizzle-orm';
import { config } from '$lib/server/config';

function renderPdf(build: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
	return new Promise((resolve, reject) => {
		const doc = new PDFDocument({ size: 'A4', margin: 50 });
		const chunks: Buffer[] = [];
		doc.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
		doc.on('end', () => resolve(Buffer.concat(chunks)));
		doc.on('error', reject);
		build(doc);
		doc.end();
	});
}

export const GET: RequestHandler = async ({ params, locals }) => {
	const student = db
		.select()
		.from(students)
		.where(eq(students.nim, params.nim))
		.get();
	if (!student) throw error(404);
	const isOwner = locals.student?.id === student.id;
	const isStaff =
		locals.user?.role === 'admin' || locals.user?.role === 'verifier';
	if (!student.isPublic && !isOwner && !isStaff) throw error(404);

	const rows = db
		.select({ achievement: achievements, category: categories })
		.from(achievements)
		.innerJoin(categories, eq(achievements.categoryId, categories.id))
		.where(
			and(
				eq(achievements.studentId, student.id),
				eq(achievements.status, 'verified')
			)
		)
		.limit(200)
		.all();
	const experienceRows = db
		.select()
		.from(experiences)
		.where(eq(experiences.studentId, student.id))
		.all();
	const qr = await QRCode.toBuffer(
		`${config.origin}/portfolio/${encodeURIComponent(student.nim)}`,
		{
			type: 'png',
			margin: 1,
			errorCorrectionLevel: 'M'
		}
	);

	const buffer = await renderPdf((doc) => {
		doc.fontSize(20).text(student.nama);
		doc
			.moveDown(0.5)
			.fontSize(11)
			.text(`${student.headline ?? ''}`);
		doc.text(`${student.programStudi} - ${student.fakultas}`);
		doc.moveDown();
		doc.fontSize(12).text('Tentang saya');
		doc.fontSize(10).text(student.bio || '-');
		doc.moveDown();
		doc.fontSize(12).text('Prestasi terverifikasi');
		for (const row of rows) {
			doc.moveDown(0.3).fontSize(11).text(row.achievement.namaKegiatan);
			doc
				.fontSize(9)
				.text(
					`${row.category.nama} | ${row.achievement.penyelenggara} | ${row.achievement.tanggalKegiatan}`
				);
			if (row.achievement.deskripsi)
				doc.fontSize(9).text(row.achievement.deskripsi);
		}
		doc.moveDown();
		doc.fontSize(12).text('Pengalaman');
		for (const experience of experienceRows) {
			doc
				.moveDown(0.3)
				.fontSize(10)
				.text(`${experience.nama} - ${experience.institusi ?? ''}`);
		}
		doc.moveDown().image(qr, { fit: [90, 90] });
		doc
			.fontSize(8)
			.text(
				`Dicetak pada ${new Intl.DateTimeFormat('id-ID').format(new Date())}`
			);
	});

	return new Response(new Uint8Array(buffer), {
		headers: {
			'Content-Type': 'application/pdf',
			'Content-Disposition': `attachment; filename="portfolio-${student.nim}.pdf"`
		}
	});
};
