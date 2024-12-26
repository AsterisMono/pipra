-- DropForeignKey
ALTER TABLE "AlbumSong" DROP CONSTRAINT "AlbumSong_albumId_fkey";

-- DropForeignKey
ALTER TABLE "AlbumSong" DROP CONSTRAINT "AlbumSong_songId_fkey";

-- AddForeignKey
ALTER TABLE "AlbumSong" ADD CONSTRAINT "AlbumSong_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AlbumSong" ADD CONSTRAINT "AlbumSong_albumId_fkey" FOREIGN KEY ("albumId") REFERENCES "Album"("id") ON DELETE CASCADE ON UPDATE CASCADE;
