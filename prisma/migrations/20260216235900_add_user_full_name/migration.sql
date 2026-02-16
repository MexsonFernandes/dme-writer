-- Add fullName to users for auth/session payload compatibility
ALTER TABLE `users`
ADD COLUMN `fullName` VARCHAR(191) NOT NULL DEFAULT '';

