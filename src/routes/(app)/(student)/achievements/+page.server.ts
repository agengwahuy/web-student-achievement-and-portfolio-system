import {
	and,
	asc,
	count,
	desc,
	eq,
	gte,
	lte,
	or,
	sql,
	type AnyColumn
} from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { achievements, categories } from '$lib/server/db/schema';

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.student)
		return {
			achievements: [],
			categories: [],
			total: 0,
			page: 1,
			pageCount: 1,
			filters: {}
		};
	const q = url.searchParams.get('q')?.trim() ?? '';
	const category = Number(url.searchParams.get('kategori'));
	const tingkat = url.searchParams.get('tingkat');
	const status = url.searchParams.get('status');
	const year = url.searchParams.get('tahun');
	const sort =
		url.searchParams.get('sort') === 'terlama'
			? 'terlama'
			: url.searchParams.get('sort') === 'nama'
				? 'nama'
				: 'terbaru';
	const page = Math.max(1, Number(url.searchParams.get('page') ?? '1') || 1);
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
	const conditions = [eq(achievements.studentId, locals.student.id)];
	if (q)
		conditions.push(
			or(
				containsText(achievements.namaKegiatan, q),
				containsText(achievements.penyelenggara, q)
			)!
		);
	if (Number.isInteger(category) && category > 0)
		conditions.push(eq(achievements.categoryId, category));
	if (tingkat && allowedTingkat.includes(tingkat))
		conditions.push(eq(achievements.tingkat, tingkat as 'campus'));
	if (status && allowedStatus.includes(status))
		conditions.push(eq(achievements.status, status as 'pending'));
	if (year && /^\d{4}$/.test(year)) {
		conditions.push(gte(achievements.tanggalKegiatan, `${year}-01-01`));
		conditions.push(lte(achievements.tanggalKegiatan, `${year}-12-31`));
	}
	const order =
		sort === 'nama'
			? asc(achievements.namaKegiatan)
			: sort === 'terlama'
				? asc(achievements.createdAt)
				: desc(achievements.createdAt);
	const total =
		db
			.select({ count: count() })
			.from(achievements)
			.where(and(...conditions))
			.get()?.count ?? 0;
	const pageCount = Math.max(1, Math.ceil(total / 10));
	const safePage = Math.min(page, pageCount);
	const rows = db
		.select()
		.from(achievements)
		.where(and(...conditions))
		.orderBy(order, desc(achievements.id))
		.limit(10)
		.offset((safePage - 1) * 10)
		.all();
	return {
		achievements: rows,
		categories: db.select().from(categories).all(),
		total,
		page: safePage,
		pageCount,
		filters: {
			q,
			kategori: category > 0 ? String(category) : '',
			tingkat: tingkat ?? '',
			status: status ?? '',
			tahun: year ?? '',
			sort
		}
	};
};
