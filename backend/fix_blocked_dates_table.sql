-- Fix BlockedDates table by adding missing columns
-- Run this script in your SQL Server database

USE [SmartAuditorium]; -- Replace with your actual database name

-- Add Reason column
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'BlockedDates' AND COLUMN_NAME = 'Reason')
BEGIN
    ALTER TABLE [BlockedDates] ADD [Reason] NVARCHAR(500) NULL;
    PRINT 'Added Reason column to BlockedDates table';
END
ELSE
BEGIN
    PRINT 'Reason column already exists in BlockedDates table';
END

-- Add CreatedAt column
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'BlockedDates' AND COLUMN_NAME = 'CreatedAt')
BEGIN
    ALTER TABLE [BlockedDates] ADD [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE();
    PRINT 'Added CreatedAt column to BlockedDates table';
END
ELSE
BEGIN
    PRINT 'CreatedAt column already exists in BlockedDates table';
END

-- Verify the changes
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'BlockedDates'
ORDER BY ORDINAL_POSITION;

PRINT 'BlockedDates table structure updated successfully!';
