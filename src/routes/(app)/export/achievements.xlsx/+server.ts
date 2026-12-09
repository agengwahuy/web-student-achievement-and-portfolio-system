import ExcelJS from 'exceljs';
import { eq, desc } from 'drizzle-orm';
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { achievements, categories, students } from '$lib/server/db/schema';

function safeCell(value: string | number | null | undefined) {
	if (value == null) return '';
	return typeof value === 'string' && /^[=+\-@\t\r]/.test(value)
		? `'${value}`
		: value;
}

export const GET: RequestHandler = async ({ locals }) => {
	if (!locals.user) throw error(401);
	if (locals.user.role === 'student' && !locals.student) throw error(403);

	const query = db
		.select({
			nim: students.nim,
			nama: students.nama,
			programStudi: students.programStudi,
			fakultas: students.fakultas,
			namaKegiatan: achievements.namaKegiatan,
			category: categories.nama,
			tingkat: achievements.tingkat,
			penyelenggara: achievements.penyelenggara,
			tanggal: achievements.tanggalKegiatan,
			peringkat: achievements.peringkat,
			status: achievements.status,
			credentialUrl: achievements.credentialUrl
		})
		.from(achievements)
		.innerJoin(students, eq(achievements.studentId, students.id))
		.innerJoin(categories, eq(achievements.categoryId, categories.id));

	const rows =
		locals.user.role === 'student'
			? query
					.where(eq(achievements.studentId, locals.student!.id))
					.orderBy(desc(achievements.createdAt))
					.limit(10000)
					.all()
			: query.orderBy(desc(achievements.createdAt)).limit(10000).all();

	const workbook = new ExcelJS.Workbook();
	const sheet = workbook.addWorksheet('Achievements');
	sheet.addRow([
		'NIM',
		'Nama',
		'Program Studi',
		'Fakultas',
		'Judul',
		'Kategori',
		'Tingkat',
		'Penyelenggara',
		'Tanggal',
		'Peringkat',
		'Status',
		'Tautan Kredensial'
	]);
	for (const row of rows) {
		sheet.addRow([
			safeCell(row.nim),
			safeCell(row.nama),
			safeCell(row.programStudi),
			safeCell(row.fakultas),
			safeCell(row.namaKegiatan),
			safeCell(row.category),
			safeCell(row.tingkat),
			safeCell(row.penyelenggara),
			safeCell(row.tanggal),
			safeCell(row.peringkat),
			safeCell(row.status),
			safeCell(row.credentialUrl)
		]);
	}
	const buffer = await workbook.xlsx.writeBuffer();
	const date = new Intl.DateTimeFormat('en-CA')
		.format(new Date())
		.replaceAll('-', '');
	return new Response(new Uint8Array(buffer), {
		headers: {
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="achievements-${date}.xlsx"`
		}
	});
};
