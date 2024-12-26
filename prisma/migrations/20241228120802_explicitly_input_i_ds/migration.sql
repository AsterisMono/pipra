/*
  Warnings:

  - You are about to drop the column `musicBrainzId` on the `Album` table. All the data in the column will be lost.
  - You are about to drop the column `musicBrainzId` on the `Artist` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Album_musicBrainzId_key";

-- DropIndex
DROP INDEX "Artist_musicBrainzId_key";

-- AlterTable
ALTER TABLE "Album" DROP COLUMN "musicBrainzId";

-- AlterTable
ALTER TABLE "Artist" DROP COLUMN "musicBrainzId";
