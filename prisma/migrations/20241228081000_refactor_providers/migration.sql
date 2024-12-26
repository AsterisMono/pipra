/*
  Warnings:

  - You are about to drop the column `localRoot` on the `MusicProvider` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `MusicProvider` table. All the data in the column will be lost.
  - You are about to drop the column `musicBrainzId` on the `Song` table. All the data in the column will be lost.
  - You are about to drop the `MusicFile` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[providerId,providerToken]` on the table `Song` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `class` to the `MusicProvider` table without a default value. This is not possible if the table is not empty.
  - Added the required column `providerId` to the `Song` table without a default value. This is not possible if the table is not empty.
  - Added the required column `providerToken` to the `Song` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "MusicFile" DROP CONSTRAINT "MusicFile_providerId_fkey";

-- DropForeignKey
ALTER TABLE "MusicFile" DROP CONSTRAINT "MusicFile_songId_fkey";

-- DropIndex
DROP INDEX "Song_musicBrainzId_key";

-- AlterTable
ALTER TABLE "MusicProvider" DROP COLUMN "localRoot",
DROP COLUMN "type",
ADD COLUMN     "class" UUID NOT NULL,
ADD COLUMN     "options" JSONB;

-- AlterTable
ALTER TABLE "Song" DROP COLUMN "musicBrainzId",
ADD COLUMN     "providerId" UUID NOT NULL,
ADD COLUMN     "providerToken" TEXT NOT NULL;

-- DropTable
DROP TABLE "MusicFile";

-- DropEnum
DROP TYPE "MusicProviderType";

-- CreateTable
CREATE TABLE "MusicCache" (
    "providerId" UUID NOT NULL,
    "providerToken" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "songId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MusicCache_pkey" PRIMARY KEY ("providerId","providerToken")
);

-- CreateIndex
CREATE UNIQUE INDEX "MusicCache_songId_key" ON "MusicCache"("songId");

-- CreateIndex
CREATE UNIQUE INDEX "Song_providerId_providerToken_key" ON "Song"("providerId", "providerToken");

-- AddForeignKey
ALTER TABLE "MusicCache" ADD CONSTRAINT "MusicCache_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "MusicProvider"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MusicCache" ADD CONSTRAINT "MusicCache_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Song" ADD CONSTRAINT "Song_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "MusicProvider"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
