ALTER TABLE `achievements` ADD `credentialUrl` text;--> statement-breakpoint
ALTER TABLE `achievements` ADD `credentialId` text;--> statement-breakpoint
ALTER TABLE `achievements` ADD `declaredAt` integer;--> statement-breakpoint
ALTER TABLE `achievements` ADD `flags` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
CREATE INDEX `achievements_credentialUrl_idx` ON `achievements` (`credentialUrl`);--> statement-breakpoint
ALTER TABLE `documents` ADD `sha256` text;--> statement-breakpoint
CREATE INDEX `documents_sha256_idx` ON `documents` (`sha256`);