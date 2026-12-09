CREATE TABLE `activity_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`actorId` integer,
	`action` text NOT NULL,
	`entityType` text NOT NULL,
	`entityId` text NOT NULL,
	`studentId` integer,
	`meta` text,
	`createdAt` integer NOT NULL,
	FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `activity_entity_idx` ON `activity_logs` (`entityType`,`entityId`);--> statement-breakpoint
CREATE INDEX `activity_student_idx` ON `activity_logs` (`studentId`);--> statement-breakpoint
CREATE INDEX `activity_created_idx` ON `activity_logs` (`createdAt`);--> statement-breakpoint
CREATE TABLE `bookmarks` (
	`userId` integer NOT NULL,
	`studentId` integer NOT NULL,
	`createdAt` integer NOT NULL,
	PRIMARY KEY(`userId`, `studentId`),
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `bookmarks_studentId_idx` ON `bookmarks` (`studentId`);--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer NOT NULL,
	`type` text NOT NULL,
	`achievementId` integer,
	`params` text,
	`readAt` integer,
	`createdAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`achievementId`) REFERENCES `achievements`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `notifications_user_read_idx` ON `notifications` (`userId`,`readAt`);--> statement-breakpoint
CREATE TABLE `password_resets` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer NOT NULL,
	`tokenHash` text NOT NULL,
	`purpose` text NOT NULL,
	`expiresAt` integer NOT NULL,
	`usedAt` integer,
	`createdAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `password_resets_tokenHash_unique` ON `password_resets` (`tokenHash`);--> statement-breakpoint
CREATE INDEX `password_resets_tokenHash_idx` ON `password_resets` (`tokenHash`);--> statement-breakpoint
CREATE INDEX `password_resets_userId_idx` ON `password_resets` (`userId`);--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_documents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`achievementId` integer,
	`experienceId` integer,
	`jenis` text NOT NULL,
	`namaAsli` text NOT NULL,
	`pathTersimpan` text NOT NULL,
	`mime` text NOT NULL,
	`ukuran` integer NOT NULL,
	`sha256` text,
	`isPublic` integer DEFAULT false NOT NULL,
	`createdAt` integer NOT NULL,
	FOREIGN KEY (`achievementId`) REFERENCES `achievements`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`experienceId`) REFERENCES `experiences`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "documents_owner_chk" CHECK(("__new_documents"."achievementId" IS NULL) <> ("__new_documents"."experienceId" IS NULL))
);
--> statement-breakpoint
INSERT INTO `__new_documents`("id", "achievementId", "experienceId", "jenis", "namaAsli", "pathTersimpan", "mime", "ukuran", "sha256", "isPublic", "createdAt") SELECT "id", "achievementId", NULL, "jenis", "namaAsli", "pathTersimpan", "mime", "ukuran", "sha256", 0, "createdAt" FROM `documents`;--> statement-breakpoint
DROP TABLE `documents`;--> statement-breakpoint
ALTER TABLE `__new_documents` RENAME TO `documents`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `documents_achievementId_idx` ON `documents` (`achievementId`);--> statement-breakpoint
CREATE INDEX `documents_experienceId_idx` ON `documents` (`experienceId`);--> statement-breakpoint
CREATE INDEX `documents_sha256_idx` ON `documents` (`sha256`);--> statement-breakpoint
CREATE TABLE `__new_experiences` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`studentId` integer NOT NULL,
	`tipe` text NOT NULL,
	`nama` text NOT NULL,
	`peran` text,
	`institusi` text,
	`tanggalMulai` text NOT NULL,
	`tanggalSelesai` text,
	`deskripsi` text,
	FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_experiences`("id", "studentId", "tipe", "nama", "peran", "institusi", "tanggalMulai", "tanggalSelesai", "deskripsi") SELECT "id", "studentId", "tipe", "nama", "peran", "institusi", "tanggalMulai", "tanggalSelesai", "deskripsi" FROM `experiences`;--> statement-breakpoint
DROP TABLE `experiences`;--> statement-breakpoint
ALTER TABLE `__new_experiences` RENAME TO `experiences`;--> statement-breakpoint
ALTER TABLE `achievements` ADD `reviewNote` text;--> statement-breakpoint
ALTER TABLE `achievements` ADD `reviewedBy` integer REFERENCES users(id);--> statement-breakpoint
ALTER TABLE `users` ADD `isActive` integer DEFAULT true NOT NULL;--> statement-breakpoint
CREATE INDEX `users_role_idx` ON `users` (`role`);--> statement-breakpoint
CREATE INDEX `students_name_idx` ON `students` (`nama`);--> statement-breakpoint
CREATE INDEX `students_programStudi_idx` ON `students` (`programStudi`);