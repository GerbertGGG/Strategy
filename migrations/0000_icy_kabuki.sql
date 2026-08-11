CREATE TABLE `Battle` (
	`id` text PRIMARY KEY NOT NULL,
	`goalId` text,
	`title` text NOT NULL,
	`description` text,
	`owner` text,
	`timeframe` text,
	`statusOverride` text,
	`order` integer DEFAULT 0 NOT NULL,
	`archived` integer DEFAULT false NOT NULL,
	`createdAt` integer DEFAULT (unixepoch('subsecond') * 1000) NOT NULL,
	`updatedAt` integer DEFAULT (unixepoch('subsecond') * 1000) NOT NULL,
	FOREIGN KEY (`goalId`) REFERENCES `Goal`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `CheckIn` (
	`id` text PRIMARY KEY NOT NULL,
	`battleId` text NOT NULL,
	`period` text NOT NULL,
	`rag` text NOT NULL,
	`progressSummary` text,
	`risks` text,
	`nextSteps` text,
	`author` text,
	`createdAt` integer DEFAULT (unixepoch('subsecond') * 1000) NOT NULL,
	FOREIGN KEY (`battleId`) REFERENCES `Battle`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `CheckIn_battleId_period_key` ON `CheckIn` (`battleId`,`period`);--> statement-breakpoint
CREATE TABLE `FinancialLine` (
	`id` text PRIMARY KEY NOT NULL,
	`uploadId` text NOT NULL,
	`kpiName` text NOT NULL,
	`period` text NOT NULL,
	`actual` real,
	`plan` real,
	`unit` text,
	`raw` text,
	`createdAt` integer DEFAULT (unixepoch('subsecond') * 1000) NOT NULL,
	FOREIGN KEY (`uploadId`) REFERENCES `FinancialUpload`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `FinancialUpload` (
	`id` text PRIMARY KEY NOT NULL,
	`filename` text NOT NULL,
	`uploadedBy` text,
	`rowCount` integer DEFAULT 0 NOT NULL,
	`mapping` text,
	`createdAt` integer DEFAULT (unixepoch('subsecond') * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `Goal` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`horizonYear` integer NOT NULL,
	`owner` text,
	`statusOverride` text,
	`order` integer DEFAULT 0 NOT NULL,
	`createdAt` integer DEFAULT (unixepoch('subsecond') * 1000) NOT NULL,
	`updatedAt` integer DEFAULT (unixepoch('subsecond') * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `KeyResultCheckIn` (
	`id` text PRIMARY KEY NOT NULL,
	`checkInId` text NOT NULL,
	`keyResultId` text NOT NULL,
	`value` real NOT NULL,
	FOREIGN KEY (`checkInId`) REFERENCES `CheckIn`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`keyResultId`) REFERENCES `KeyResult`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `KeyResultCheckIn_checkInId_keyResultId_key` ON `KeyResultCheckIn` (`checkInId`,`keyResultId`);--> statement-breakpoint
CREATE TABLE `KeyResult` (
	`id` text PRIMARY KEY NOT NULL,
	`battleId` text NOT NULL,
	`title` text NOT NULL,
	`unit` text,
	`startValue` real DEFAULT 0 NOT NULL,
	`targetValue` real NOT NULL,
	`currentValue` real DEFAULT 0 NOT NULL,
	`direction` text DEFAULT 'increase' NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`battleId`) REFERENCES `Battle`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `KpiValue` (
	`id` text PRIMARY KEY NOT NULL,
	`kpiId` text NOT NULL,
	`period` text NOT NULL,
	`actual` real,
	`plan` real,
	`forecast` real,
	`source` text DEFAULT 'MANUAL' NOT NULL,
	`uploadId` text,
	`createdAt` integer DEFAULT (unixepoch('subsecond') * 1000) NOT NULL,
	FOREIGN KEY (`kpiId`) REFERENCES `Kpi`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`uploadId`) REFERENCES `FinancialUpload`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `KpiValue_kpiId_period_key` ON `KpiValue` (`kpiId`,`period`);--> statement-breakpoint
CREATE TABLE `Kpi` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`category` text DEFAULT 'Finanzen' NOT NULL,
	`unit` text,
	`direction` text DEFAULT 'increase' NOT NULL,
	`target` real,
	`isHeadline` integer DEFAULT false NOT NULL,
	`source` text DEFAULT 'MANUAL' NOT NULL,
	`createdAt` integer DEFAULT (unixepoch('subsecond') * 1000) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `Kpi_name_key` ON `Kpi` (`name`);--> statement-breakpoint
CREATE TABLE `Milestone` (
	`id` text PRIMARY KEY NOT NULL,
	`battleId` text NOT NULL,
	`title` text NOT NULL,
	`dueDate` integer NOT NULL,
	`completedAt` integer,
	`status` text DEFAULT 'PLANNED' NOT NULL,
	`owner` text,
	`order` integer DEFAULT 0 NOT NULL,
	`createdAt` integer DEFAULT (unixepoch('subsecond') * 1000) NOT NULL,
	FOREIGN KEY (`battleId`) REFERENCES `Battle`(`id`) ON UPDATE no action ON DELETE cascade
);
