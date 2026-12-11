ALTER TABLE `users` ADD `deactivatedAt` integer;--> statement-breakpoint
UPDATE `users`
SET `deactivatedAt` = (CAST(strftime('%s', 'now') AS INTEGER) * 1000)
WHERE `isActive` = 0 AND `deactivatedAt` IS NULL;