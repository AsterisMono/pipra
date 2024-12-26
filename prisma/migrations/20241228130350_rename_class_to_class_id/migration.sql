/*
  Warnings:

  - You are about to drop the column `class` on the `MusicProvider` table. All the data in the column will be lost.
  - Added the required column `classId` to the `MusicProvider` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "MusicProvider" DROP COLUMN "class",
ADD COLUMN     "classId" UUID NOT NULL;
