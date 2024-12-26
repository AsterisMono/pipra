/*
  Warnings:

  - You are about to drop the column `songId` on the `MusicCache` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "MusicCache" DROP CONSTRAINT "MusicCache_songId_fkey";

-- DropIndex
DROP INDEX "MusicCache_songId_key";

-- AlterTable
ALTER TABLE "MusicCache" DROP COLUMN "songId";
