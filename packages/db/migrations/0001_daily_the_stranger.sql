CREATE TABLE `join_requests` (
	`activity_id` text NOT NULL,
	`user_id` text NOT NULL,
	`status` text NOT NULL,
	`message` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`decided_at` integer,
	PRIMARY KEY(`activity_id`, `user_id`),
	FOREIGN KEY (`activity_id`) REFERENCES `activities`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `join_requests_user_idx` ON `join_requests` (`user_id`);--> statement-breakpoint
ALTER TABLE `users` ADD `auth_id` text NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `avatar_emoji` text NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `gender` text NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `birth_place` text NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `birth_date` integer NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `bio` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `interests` text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `users_auth_id_unique` ON `users` (`auth_id`);