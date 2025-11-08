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
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `announcements_id` PRIMARY KEY(`id`)
);
