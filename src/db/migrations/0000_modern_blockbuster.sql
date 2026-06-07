CREATE TABLE `command_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`command_name` text NOT NULL,
	`user_jid` text,
	`group_jid` text,
	`success` integer NOT NULL,
	`duration_ms` integer,
	`error_code` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `group_settings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`group_id` text NOT NULL,
	`prefix` text DEFAULT '.' NOT NULL,
	`welcome_enabled` integer DEFAULT false NOT NULL,
	`welcome_template` text,
	`goodbye_enabled` integer DEFAULT false NOT NULL,
	`goodbye_template` text,
	`rules_text` text,
	`antilink_enabled` integer DEFAULT false NOT NULL,
	`disabled_commands_json` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `group_settings_group_id_unique` ON `group_settings` (`group_id`);--> statement-breakpoint
CREATE TABLE `groups` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`jid` text NOT NULL,
	`name` text,
	`is_banned` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `groups_jid_unique` ON `groups` (`jid`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`jid` text NOT NULL,
	`display_name` text,
	`xp` integer DEFAULT 0 NOT NULL,
	`coin` integer DEFAULT 0 NOT NULL,
	`is_banned` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_jid_unique` ON `users` (`jid`);