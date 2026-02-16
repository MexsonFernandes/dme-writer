-- Add detailed intake type for US hospital-ready patient record intake schema
ALTER TABLE `documents`
ADD COLUMN `documentIntakeType` VARCHAR(191) NULL;

