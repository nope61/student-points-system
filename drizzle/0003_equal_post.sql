CREATE TABLE `studentModificationHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`modificationType` enum('name','password') NOT NULL,
	`oldValue` varchar(200),
	`newValue` varchar(200),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `studentModificationHistory_id` PRIMARY KEY(`id`)
);
