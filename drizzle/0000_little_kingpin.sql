CREATE TABLE `achievements` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`studentId` integer NOT NULL,
	`namaKegiatan` text NOT NULL,
	`tingkat` text NOT NULL,
	`penyelenggara` text NOT NULL,
	`tanggalKegiatan` text NOT NULL,
	`categoryId` integer NOT NULL,
	`peringkat` text NOT NULL,
	`deskripsi` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`catatanAdmin` text,
	`verifiedBy` integer,
	`verifiedAt` integer,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`categoryId`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`verifiedBy`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `achievements_studentId_idx` ON `achievements` (`studentId`);--> statement-breakpoint
CREATE INDEX `achievements_status_idx` ON `achievements` (`status`);--> statement-breakpoint
CREATE INDEX `achievements_categoryId_idx` ON `achievements` (`categoryId`);--> statement-breakpoint
CREATE INDEX `achievements_tanggalKegiatan_idx` ON `achievements` (`tanggalKegiatan`);--> statement-breakpoint
CREATE TABLE `categories` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_kode_unique` ON `categories` (`kode`);--> statement-breakpoint
CREATE TABLE `documents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`achievementId` integer NOT NULL,
	`jenis` text NOT NULL,
	`namaAsli` text NOT NULL,
	`pathTersimpan` text NOT NULL,
	`mime` text NOT NULL,
	`ukuran` integer NOT NULL,
	`createdAt` integer NOT NULL,
	FOREIGN KEY (`achievementId`) REFERENCES `achievements`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `documents_achievementId_idx` ON `documents` (`achievementId`);--> statement-breakpoint
CREATE TABLE `experiences` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`studentId` integer NOT NULL,
	`tipe` text NOT NULL,
	`nama` text NOT NULL,
	`peran` text,
	`institusi` text NOT NULL,
	`tanggalMulai` text NOT NULL,
	`tanggalSelesai` text,
	`deskripsi` text,
	FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` integer NOT NULL,
	`expiresAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `students` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer NOT NULL,
	`nama` text NOT NULL,
	`nim` text NOT NULL,
	`programStudi` text NOT NULL,
	`fakultas` text NOT NULL,
	`email` text NOT NULL,
	`fotoPath` text,
	`noHp` text DEFAULT '' NOT NULL,
	`angkatan` text DEFAULT '' NOT NULL,
	`bio` text DEFAULT '' NOT NULL,
	`linkedinUrl` text DEFAULT '' NOT NULL,
	`isPublic` integer DEFAULT false NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `students_userId_unique` ON `students` (`userId`);--> statement-breakpoint
CREATE UNIQUE INDEX `students_nim_unique` ON `students` (`nim`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`passwordHash` text NOT NULL,
	`role` text DEFAULT 'mahasiswa' NOT NULL,
	`createdAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);