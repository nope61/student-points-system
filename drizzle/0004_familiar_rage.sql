CREATE TABLE `badges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`badgeRarity` enum('COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHICAL','ONE_ABOVE_ALL') NOT NULL,
	`imageUrl` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `badges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gachaHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`keyType` enum('BRONZE','SILVER','GOLD') NOT NULL,
	`badgeId` int NOT NULL,
	`badgeRarity` enum('COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHICAL','ONE_ABOVE_ALL') NOT NULL,
	`pullCount` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `gachaHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pityCounter` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`keyType` enum('BRONZE','SILVER','GOLD') NOT NULL,
	`pullsSinceLastLegendary` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pityCounter_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `studentBadges` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`badgeId` int NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`obtainedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `studentBadges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `studentFragments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`fragmentCount` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `studentFragments_id` PRIMARY KEY(`id`),
	CONSTRAINT `studentFragments_studentId_unique` UNIQUE(`studentId`)
);
--> statement-breakpoint
CREATE TABLE `studentKeys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`keyType` enum('BRONZE','SILVER','GOLD') NOT NULL,
	`quantity` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `studentKeys_id` PRIMARY KEY(`id`)
);
