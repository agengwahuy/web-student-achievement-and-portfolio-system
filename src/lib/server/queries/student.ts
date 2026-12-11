import { eq, or } from 'drizzle-orm';
import { db } from '../db';
import {
	achievements,
	activityLogs,
	documents,
	experiences,
	students,
	users
} from '../db/schema';

export function deleteStudentAccount(studentId: number, actorId: number) {
	return db.transaction((tx) => {
		const student = tx
			.select()
			.from(students)
			.where(eq(students.id, studentId))
			.get();
		if (!student) return null;

		const user = tx
			.select()
			.from(users)
			.where(eq(users.id, student.userId))
			.get();
		if (!user || user.role !== 'student')
			throw new Error('Student account invariant violated');

		const documentFiles = tx
			.select({ path: documents.pathTersimpan })
			.from(documents)
			.leftJoin(achievements, eq(documents.achievementId, achievements.id))
			.leftJoin(experiences, eq(documents.experienceId, experiences.id))
			.where(
				or(
					eq(achievements.studentId, studentId),
					eq(experiences.studentId, studentId)
				)
			)
			.all()
			.map((document) => document.path);

		tx.insert(activityLogs)
			.values({
				actorId: user.id === actorId ? null : actorId,
				action: 'student_deleted',
				entityType: 'student',
				entityId: String(student.id),
				studentId: student.id,
				createdAt: new Date()
			})
			.run();

		const deleted = tx.delete(users).where(eq(users.id, user.id)).run();
		if (deleted.changes !== 1)
			throw new Error('Student account could not be deleted');

		return {
			filePaths: [...documentFiles, student.fotoPath].filter(
				(path): path is string => path !== null
			)
		};
	});
}
