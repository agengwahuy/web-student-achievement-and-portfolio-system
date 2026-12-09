import { db } from '$lib/server/db';
import { sql } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => {
	const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
	const pageSize = 20;
	const studyProgram = url.searchParams.get('studyProgram')?.trim() ?? '';
	const rows = db.all(sql`
		SELECT s.id, s.nim, s.nama AS name, s.programStudi AS studyProgram,
		       s.fotoPath AS photoName,
		       COUNT(a.id) AS verifiedCount,
		       RANK() OVER (ORDER BY COUNT(a.id) DESC) AS position
		FROM students s
		JOIN achievements a ON a.studentId = s.id AND a.status = 'verified'
		WHERE s.isPublic = 1
		${studyProgram ? sql`AND s.programStudi = ${studyProgram}` : sql``}
		GROUP BY s.id
		ORDER BY verifiedCount DESC, s.nama ASC
		LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}
	`) as Array<{
		id: number;
		nim: string;
		name: string;
		studyProgram: string;
		photoName: string | null;
		verifiedCount: number;
		position: number;
	}>;
	return { rows, page, studyProgram };
};
