import type { AlbumId, ArtistId, ProviderClassId, SongId } from '~pipra/types/branded';

export const SUPPORTED_FILE_TYPE_LIST = ['mp3', 'm4a', 'wav', 'flac'] as const;
export type SUPPORTED_FILE_TYPE = (typeof SUPPORTED_FILE_TYPE_LIST)[number];
export type SUPPORTED_FILE_EXT = `.${SUPPORTED_FILE_TYPE}`;
export const UNKNOWN_ARTIST_ID = 'a0b01ea6-0424-4431-9bef-727b008b5c75';
export const UNKNOWN_ARTIST_NAME = 'Unknown Artist';
export const UNKNOWN_ALBUM_ID = 'cb7a66b5-acd5-4061-acb8-f952865f0a3e';
export const UNKNOWN_ALBUM_TITLE = 'Unknown Album';

export const LOCAL_PROVIDER_CLASS = '94b0581b-e4c7-4034-b71d-1a5126682626' as ProviderClassId;
export const YOUTUBE_PROVIDER_CLASS = '9348140b-9170-4925-879b-53394a640e4c' as ProviderClassId;
export const BILIBILI_PROVIDER_CLASS = '5b377099-0989-4559-8203-89712d3eee1f' as ProviderClassId;

export const CLIENT_DISCONNECT_GRACE_PERIOD_MS = 3000;

export const CLIENT_ID_HEADER = 'x-pipra-client-id';

/**
 * The 'elapsed' playback state will change once per second when playing
 * We don't want to send every 'elapased' update to remote server
 * only when 'elapsed' has changed more than this delta.
 *
 * See: persistEngine.ts
 */
export const ELAPSED_TIME_REGISTER_DELTA = 1.5;

export const REMOTE_PLAYBACK_STATE_RW_THROTTLE_MS = 50;

export const apiSongCoverImage = (id: SongId) => `/api/song/${id}/coverImage`;
export const apiSongStream = (id: SongId) => `/api/song/${id}/stream`;
export const apiArtistAvatarImage = (id: ArtistId) => `/api/artist/${id}/avatar`;
export const apiAlbumCoverImage = (id: AlbumId) => `/api/album/${id}/coverImage`;
