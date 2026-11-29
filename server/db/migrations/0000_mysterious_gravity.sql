CREATE TABLE `checks` (
	`id` integer PRIMARY KEY NOT NULL,
	`n` integer NOT NULL,
	`value` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `checks_n_unique` ON `checks` (`n`);