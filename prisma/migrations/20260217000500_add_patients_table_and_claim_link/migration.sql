-- Create patients table for reusable patient identity records
CREATE TABLE `patients` (
  `id` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `firstName` VARCHAR(191) NOT NULL,
  `lastName` VARCHAR(191) NOT NULL,
  `dateOfBirth` DATETIME(3) NOT NULL,
  `sexAtBirth` ENUM('M', 'F', 'OTHER') NULL,
  `phone` VARCHAR(191) NULL,
  `email` VARCHAR(191) NULL,
  `addressLine1` VARCHAR(191) NULL,
  `addressLine2` VARCHAR(191) NULL,
  `city` VARCHAR(191) NULL,
  `state` VARCHAR(191) NULL,
  `zipCode` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `patients_userId_idx`(`userId`),
  INDEX `patients_lastName_firstName_idx`(`lastName`, `firstName`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Link claims to a reusable patient record (optional)
ALTER TABLE `claims`
ADD COLUMN `patientId` VARCHAR(191) NULL;

CREATE INDEX `claims_patientId_idx` ON `claims`(`patientId`);

ALTER TABLE `claims`
ADD CONSTRAINT `claims_patientId_fkey`
FOREIGN KEY (`patientId`) REFERENCES `patients`(`id`)
ON DELETE SET NULL ON UPDATE CASCADE;

-- Link patient ownership to users
ALTER TABLE `patients`
ADD CONSTRAINT `patients_userId_fkey`
FOREIGN KEY (`userId`) REFERENCES `users`(`id`)
ON DELETE CASCADE ON UPDATE CASCADE;

