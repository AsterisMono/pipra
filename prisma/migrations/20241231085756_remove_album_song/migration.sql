/*
  Warnings:

  - You are about to drop the `AlbumSong` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `albumId` to the `Song` table without a default value. This is not possible if the table is not empty.
  - Added the required column `positionInAlbum` to the `Song` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "AlbumSong" DROP CONSTRAINT "AlbumSong_albumId_fkey";

-- DropForeignKey
ALTER TABLE "AlbumSong" DROP CONSTRAINT "AlbumSong_songId_fkey";

-- AlterTable
ALTER TABLE "Song" ADD COLUMN     "albumId" UUID NOT NULL,
ADD COLUMN     "positionInAlbum" INTEGER NOT NULL,
ALTER COLUMN "length" SET DATA TYPE DOUBLE PRECISION;

-- DropTable
DROP TABLE "AlbumSong";

-- AddForeignKey
ALTER TABLE "Song" ADD CONSTRAINT "Song_albumId_fkey" FOREIGN KEY ("albumId") REFERENCES "Album"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
