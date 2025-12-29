CREATE TABLE `deals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` enum('flight','cruise') NOT NULL,
	`origin` varchar(255) NOT NULL,
	`destination` varchar(255) NOT NULL,
	`originalPrice` decimal(10,2) NOT NULL,
	`currentPrice` decimal(10,2) NOT NULL,
	`discountPercent` int NOT NULL,
	`officialLink` text NOT NULL,
	`company` varchar(255) NOT NULL,
	`departureDate` timestamp NOT NULL,
	`returnDate` timestamp,
	`validated` boolean NOT NULL DEFAULT false,
	`active` boolean NOT NULL DEFAULT true,
	`validationScore` int DEFAULT 0,
	`description` text,
	`imageUrl` text,
	`currency` varchar(10) NOT NULL DEFAULT 'BRL',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `deals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `integrationLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`source` varchar(100) NOT NULL,
	`type` enum('api','scraper') NOT NULL,
	`status` enum('success','error','warning') NOT NULL,
	`message` text,
	`dealsFound` int DEFAULT 0,
	`executionTime` int,
	`errorDetails` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `integrationLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `priceHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dealId` int NOT NULL,
	`price` decimal(10,2) NOT NULL,
	`source` varchar(100) NOT NULL,
	`recordedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `priceHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `statistics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`date` timestamp NOT NULL,
	`totalDeals` int DEFAULT 0,
	`activeDeals` int DEFAULT 0,
	`flightDeals` int DEFAULT 0,
	`cruiseDeals` int DEFAULT 0,
	`avgDiscount` decimal(5,2),
	`dealsOver70Percent` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `statistics_id` PRIMARY KEY(`id`)
);
