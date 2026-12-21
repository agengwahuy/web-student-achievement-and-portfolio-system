import ExcelJS from 'exceljs';
import {
	and,
	asc,
	desc,
	eq,
	gte,
	lte,
	or,
	sql,
	type AnyColumn
} from 'drizzle-orm';
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '#lib/server/db';
import { achievements, categories, students } from '#lib/server/db/schema';

function safeCell(value: string | number | null | undefined) {
	if (value == null) return '';
	return typeof value === 'string' && /^[=+\-@\t\r]/.test(value)
		? `'${value}`
		: value;
}

export const GET: RequestHandler = async ({ locals, url }) => {
	if (!locals.user) throw error(401);
	if (locals.user.role === 'student' && !locals.student) throw error(403);

	const q = url.searchParams.get('q')?.trim() ?? '';
	const category = Number(url.searchParams.get('kategori'));
	const tingkat = url.searchParams.get('tingkat');
	const status = url.searchParams.get('status');
	const year = url.searchParams.get('tahun');
	const sort = url.searchParams.get('sort');
	const allowedTingkat = [
		'campus',
		'city',
		'province',
		'national',
		'international'
	];
	const allowedStatus = ['pending', 'verified', 'rejected'];
	const escapeLike = (value: string) => value.replace(/[\\%_]/g, '\\$&');
	const containsText = (column: AnyColumn, value: string) =>
		sql`${column} LIKE ${`%${escapeLike(value)}%`} ESCAPE '\\'`;
	const conditions = [];
	if (locals.user.role === 'student') {
		conditions.push(eq(achievements.studentId, locals.student!.id));
	}
	if (q) {
		conditions.push(
			or(
				containsText(achievements.namaKegiatan, q),
				containsText(achievements.penyelenggara, q)
			)!
		);
	}
	if (Number.isInteger(category) && category > 0) {
		conditions.push(eq(achievements.categoryId, category));
	}
	if (tingkat && allowedTingkat.includes(tingkat)) {
		conditions.push(eq(achievements.tingkat, tingkat as 'campus'));
	}
	if (status && allowedStatus.includes(status)) {
		conditions.push(eq(achievements.status, status as 'pending'));
	}
	if (year && /^\d{4}$/.test(year)) {
		conditions.push(gte(achievements.tanggalKegiatan, `${year}-01-01`));
		conditions.push(lte(achievements.tanggalKegiatan, `${year}-12-31`));
	}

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
	const order =
		sort === 'terlama'
			? asc(achievements.createdAt)
			: sort === 'nama'
				? asc(achievements.namaKegiatan)
				: desc(achievements.createdAt);
	const filteredQuery = conditions.length
		? query.where(and(...conditions))
		: query;
	const rows = filteredQuery.orderBy(order).limit(10000).all();

	const workbook = new ExcelJS.Workbook();
	const sheet = workbook.addWorksheet('Achievements');
	const header = sheet.addRow([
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
	header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
	header.fill = {
		type: 'pattern',
		pattern: 'solid',
		fgColor: { argb: 'FF1757B8' }
	};
	sheet.views = [{ state: 'frozen', ySplit: 1 }];
	sheet.autoFilter = {
		from: { row: 1, column: 1 },
		to: { row: 1, column: header.cellCount }
	};
	sheet.columns = [
		{ width: 18 },
		{ width: 28 },
		{ width: 26 },
		{ width: 24 },
		{ width: 36 },
		{ width: 22 },
		{ width: 18 },
		{ width: 28 },
		{ width: 16 },
		{ width: 18 },
		{ width: 22 },
		{ width: 42 }
	];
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
