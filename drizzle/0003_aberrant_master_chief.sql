CREATE TABLE `announcements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`studentName` varchar(100) NOT NULL,
	`badgeId` int NOT NULL,
	`badgeName` varchar(100) NOT NULL,
	`badgeRarity` enum('COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHICAL','ONE_ABOVE_ALL') NOT NULL,
	`badgeQuality` enum('STANDARD','GOLD','RAINBOW','ASTRAL') NOT NULL DEFAULT 'STANDARD',
	`keyType` enum('BRONZE','SILVER','GOLD') NOT NULL,
	`keyQuality` enum('STANDARD','GOLD','ASTRAL','RAINBOW') NOT NULL DEFAULT 'STANDARD',
	`createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP',
	CONSTRAINT `announcements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `badges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`badgeRarity` enum('COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHICAL','ONE_ABOVE_ALL') NOT NULL,
	`imageUrl` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP',
	`series` varchar(50),
	`badgeCode` varchar(20),
	`flavorText` text
);
--> statement-breakpoint
CREATE TABLE `gachaHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`keyType` enum('BRONZE','SILVER','GOLD') NOT NULL,
	`badgeId` int NOT NULL,
	`badgeRarity` enum('COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHICAL','ONE_ABOVE_ALL') NOT NULL,
	`pullCount` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP',
	`keyQuality` enum('STANDARD','GOLD','ASTRAL','RAINBOW') NOT NULL DEFAULT 'STANDARD'
);
--> statement-breakpoint
CREATE TABLE `pityCounter` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`keyType` enum('BRONZE','SILVER','GOLD') NOT NULL,
	`pullsSinceLastLegendary` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `studentBadges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`badgeId` int NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`obtainedAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP',
	`badgeQuality` enum('STANDARD','GOLD','RAINBOW','ASTRAL') NOT NULL DEFAULT 'STANDARD'
);
--> statement-breakpoint
CREATE TABLE `studentFragments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`fragmentCount` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `studentKeys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`keyType` enum('BRONZE','SILVER','GOLD') NOT NULL,
	`quantity` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`keyQuality` enum('STANDARD','GOLD','ASTRAL','RAINBOW') NOT NULL DEFAULT 'STANDARD'
);
--> statement-breakpoint
CREATE TABLE `studentModificationHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`modificationType` enum('name','password') NOT NULL,
	`oldValue` varchar(200),
	`newValue` varchar(200),
	`createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP'
);
--> statement-breakpoint
ALTER TABLE `students` DROP INDEX `students_studentNumber_unique`;--> statement-breakpoint
ALTER TABLE `users` DROP INDEX `users_openId_unique`;--> statement-breakpoint
ALTER TABLE `lotteryRecords` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `pointRecords` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `students` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `users` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `lotteryRecords` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `pointRecords` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `students` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `lastSignedIn` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
CREATE INDEX `studentFragments_studentId_unique` ON `studentFragments` (`studentId`);--> statement-breakpoint
CREATE INDEX `students_studentNumber_unique` ON `students` (`studentNumber`);--> statement-breakpoint
CREATE INDEX `users_openId_unique` ON `users` (`openId`);