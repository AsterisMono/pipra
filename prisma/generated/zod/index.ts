import { z } from 'zod';
import { Prisma } from '@prisma/client';

/////////////////////////////////////////
// HELPER FUNCTIONS
/////////////////////////////////////////

// JSON
//------------------------------------------------------

export type NullableJsonInput = Prisma.JsonValue | null | 'JsonNull' | 'DbNull' | Prisma.NullTypes.DbNull | Prisma.NullTypes.JsonNull;

export const transformJsonNull = (v?: NullableJsonInput) => {
  if (!v || v === 'DbNull') return Prisma.DbNull;
  if (v === 'JsonNull') return Prisma.JsonNull;
  return v;
};

export const JsonValueSchema: z.ZodType<Prisma.JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.literal(null),
    z.record(z.lazy(() => JsonValueSchema.optional())),
    z.array(z.lazy(() => JsonValueSchema)),
  ])
);

export type JsonValueType = z.infer<typeof JsonValueSchema>;

export const NullableJsonValue = z
  .union([JsonValueSchema, z.literal('DbNull'), z.literal('JsonNull')])
  .nullable()
  .transform((v) => transformJsonNull(v));

export type NullableJsonValueType = z.infer<typeof NullableJsonValue>;

export const InputJsonValueSchema: z.ZodType<Prisma.InputJsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.object({ toJSON: z.function(z.tuple([]), z.any()) }),
    z.record(z.lazy(() => z.union([InputJsonValueSchema, z.literal(null)]))),
    z.array(z.lazy(() => z.union([InputJsonValueSchema, z.literal(null)]))),
  ])
);

export type InputJsonValueType = z.infer<typeof InputJsonValueSchema>;


/////////////////////////////////////////
// ENUMS
/////////////////////////////////////////

export const TransactionIsolationLevelSchema = z.enum(['ReadUncommitted','ReadCommitted','RepeatableRead','Serializable']);

export const MusicProviderScalarFieldEnumSchema = z.enum(['id','classId','options','createdAt','updatedAt']);

export const MusicCacheScalarFieldEnumSchema = z.enum(['providerId','providerToken','path','createdAt','updatedAt']);

export const SongScalarFieldEnumSchema = z.enum(['id','providerId','providerToken','title','length','coverImagePath','createdAt','updatedAt']);

export const ArtistScalarFieldEnumSchema = z.enum(['id','name','avatarPath','createdAt','updatedAt']);

export const AlbumScalarFieldEnumSchema = z.enum(['id','title','albumArtists','coverImagePath','createdAt','updatedAt']);

export const AlbumSongScalarFieldEnumSchema = z.enum(['id','songId','albumId','positionInAlbum']);

export const PlaylistSongScalarFieldEnumSchema = z.enum(['id','songId','playlistId','positionInPlaylist','addedAt']);

export const PlaylistScalarFieldEnumSchema = z.enum(['id','name','description','ownerId','createdAt','updatedAt']);

export const UserScalarFieldEnumSchema = z.enum(['id','userName','displayName','passwordHash','role','createdAt','updatedAt']);

export const AccessTokenScalarFieldEnumSchema = z.enum(['token','userId','createdAt']);

export const SortOrderSchema = z.enum(['asc','desc']);

export const NullableJsonNullValueInputSchema = z.enum(['DbNull','JsonNull',]).transform((value) => value === 'JsonNull' ? Prisma.JsonNull : value === 'DbNull' ? Prisma.DbNull : value);

export const QueryModeSchema = z.enum(['default','insensitive']);

export const JsonNullValueFilterSchema = z.enum(['DbNull','JsonNull','AnyNull',]).transform((value) => value === 'JsonNull' ? Prisma.JsonNull : value === 'DbNull' ? Prisma.JsonNull : value === 'AnyNull' ? Prisma.AnyNull : value);

export const NullsOrderSchema = z.enum(['first','last']);

export const RoleSchema = z.enum(['ADMIN','USER']);

export type RoleType = `${z.infer<typeof RoleSchema>}`

/////////////////////////////////////////
// MODELS
/////////////////////////////////////////

/////////////////////////////////////////
// MUSIC PROVIDER SCHEMA
/////////////////////////////////////////

export const MusicProviderSchema = z.object({
  id: z.string().uuid(),
  classId: z.string(),
  options: JsonValueSchema.nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type MusicProvider = z.infer<typeof MusicProviderSchema>

/////////////////////////////////////////
// MUSIC CACHE SCHEMA
/////////////////////////////////////////

export const MusicCacheSchema = z.object({
  providerId: z.string(),
  providerToken: z.string(),
  path: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type MusicCache = z.infer<typeof MusicCacheSchema>

/////////////////////////////////////////
// SONG SCHEMA
/////////////////////////////////////////

export const SongSchema = z.object({
  id: z.string(),
  providerId: z.string(),
  providerToken: z.string(),
  title: z.string(),
  length: z.number().int(),
  coverImagePath: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type Song = z.infer<typeof SongSchema>

/////////////////////////////////////////
// ARTIST SCHEMA
/////////////////////////////////////////

export const ArtistSchema = z.object({
  id: z.string(),
  name: z.string(),
  avatarPath: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type Artist = z.infer<typeof ArtistSchema>

/////////////////////////////////////////
// ALBUM SCHEMA
/////////////////////////////////////////

export const AlbumSchema = z.object({
  id: z.string(),
  title: z.string(),
  albumArtists: z.string(),
  coverImagePath: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type Album = z.infer<typeof AlbumSchema>

/////////////////////////////////////////
// ALBUM SONG SCHEMA
/////////////////////////////////////////

export const AlbumSongSchema = z.object({
  id: z.string().uuid(),
  songId: z.string(),
  albumId: z.string(),
  positionInAlbum: z.number().int(),
})

export type AlbumSong = z.infer<typeof AlbumSongSchema>

/////////////////////////////////////////
// PLAYLIST SONG SCHEMA
/////////////////////////////////////////

export const PlaylistSongSchema = z.object({
  id: z.string().uuid(),
  songId: z.string(),
  playlistId: z.string(),
  positionInPlaylist: z.number().int(),
  addedAt: z.coerce.date(),
})

export type PlaylistSong = z.infer<typeof PlaylistSongSchema>

/////////////////////////////////////////
// PLAYLIST SCHEMA
/////////////////////////////////////////

export const PlaylistSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string(),
  ownerId: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type Playlist = z.infer<typeof PlaylistSchema>

/////////////////////////////////////////
// USER SCHEMA
/////////////////////////////////////////

export const UserSchema = z.object({
  role: RoleSchema,
  id: z.string().uuid(),
  userName: z.string(),
  displayName: z.string(),
  passwordHash: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type User = z.infer<typeof UserSchema>

/////////////////////////////////////////
// ACCESS TOKEN SCHEMA
/////////////////////////////////////////

export const AccessTokenSchema = z.object({
  token: z.string(),
  userId: z.string(),
  createdAt: z.coerce.date(),
})

export type AccessToken = z.infer<typeof AccessTokenSchema>

/////////////////////////////////////////
// SELECT & INCLUDE
/////////////////////////////////////////

// MUSIC PROVIDER
//------------------------------------------------------

export const MusicProviderIncludeSchema: z.ZodType<Prisma.MusicProviderInclude> = z.object({
  caches: z.union([z.boolean(),z.lazy(() => MusicCacheFindManyArgsSchema)]).optional(),
  songs: z.union([z.boolean(),z.lazy(() => SongFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => MusicProviderCountOutputTypeArgsSchema)]).optional(),
}).strict()

export const MusicProviderArgsSchema: z.ZodType<Prisma.MusicProviderDefaultArgs> = z.object({
  select: z.lazy(() => MusicProviderSelectSchema).optional(),
  include: z.lazy(() => MusicProviderIncludeSchema).optional(),
}).strict();

export const MusicProviderCountOutputTypeArgsSchema: z.ZodType<Prisma.MusicProviderCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => MusicProviderCountOutputTypeSelectSchema).nullish(),
}).strict();

export const MusicProviderCountOutputTypeSelectSchema: z.ZodType<Prisma.MusicProviderCountOutputTypeSelect> = z.object({
  caches: z.boolean().optional(),
  songs: z.boolean().optional(),
}).strict();

export const MusicProviderSelectSchema: z.ZodType<Prisma.MusicProviderSelect> = z.object({
  id: z.boolean().optional(),
  classId: z.boolean().optional(),
  options: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  updatedAt: z.boolean().optional(),
  caches: z.union([z.boolean(),z.lazy(() => MusicCacheFindManyArgsSchema)]).optional(),
  songs: z.union([z.boolean(),z.lazy(() => SongFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => MusicProviderCountOutputTypeArgsSchema)]).optional(),
}).strict()

// MUSIC CACHE
//------------------------------------------------------

export const MusicCacheIncludeSchema: z.ZodType<Prisma.MusicCacheInclude> = z.object({
  provider: z.union([z.boolean(),z.lazy(() => MusicProviderArgsSchema)]).optional(),
}).strict()

export const MusicCacheArgsSchema: z.ZodType<Prisma.MusicCacheDefaultArgs> = z.object({
  select: z.lazy(() => MusicCacheSelectSchema).optional(),
  include: z.lazy(() => MusicCacheIncludeSchema).optional(),
}).strict();

export const MusicCacheSelectSchema: z.ZodType<Prisma.MusicCacheSelect> = z.object({
  providerId: z.boolean().optional(),
  providerToken: z.boolean().optional(),
  path: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  updatedAt: z.boolean().optional(),
  provider: z.union([z.boolean(),z.lazy(() => MusicProviderArgsSchema)]).optional(),
}).strict()

// SONG
//------------------------------------------------------

export const SongIncludeSchema: z.ZodType<Prisma.SongInclude> = z.object({
  provider: z.union([z.boolean(),z.lazy(() => MusicProviderArgsSchema)]).optional(),
  artists: z.union([z.boolean(),z.lazy(() => ArtistFindManyArgsSchema)]).optional(),
  asPlaylistSongs: z.union([z.boolean(),z.lazy(() => PlaylistSongFindManyArgsSchema)]).optional(),
  asAlbumSong: z.union([z.boolean(),z.lazy(() => AlbumSongArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => SongCountOutputTypeArgsSchema)]).optional(),
}).strict()

export const SongArgsSchema: z.ZodType<Prisma.SongDefaultArgs> = z.object({
  select: z.lazy(() => SongSelectSchema).optional(),
  include: z.lazy(() => SongIncludeSchema).optional(),
}).strict();

export const SongCountOutputTypeArgsSchema: z.ZodType<Prisma.SongCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => SongCountOutputTypeSelectSchema).nullish(),
}).strict();

export const SongCountOutputTypeSelectSchema: z.ZodType<Prisma.SongCountOutputTypeSelect> = z.object({
  artists: z.boolean().optional(),
  asPlaylistSongs: z.boolean().optional(),
}).strict();

export const SongSelectSchema: z.ZodType<Prisma.SongSelect> = z.object({
  id: z.boolean().optional(),
  providerId: z.boolean().optional(),
  providerToken: z.boolean().optional(),
  title: z.boolean().optional(),
  length: z.boolean().optional(),
  coverImagePath: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  updatedAt: z.boolean().optional(),
  provider: z.union([z.boolean(),z.lazy(() => MusicProviderArgsSchema)]).optional(),
  artists: z.union([z.boolean(),z.lazy(() => ArtistFindManyArgsSchema)]).optional(),
  asPlaylistSongs: z.union([z.boolean(),z.lazy(() => PlaylistSongFindManyArgsSchema)]).optional(),
  asAlbumSong: z.union([z.boolean(),z.lazy(() => AlbumSongArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => SongCountOutputTypeArgsSchema)]).optional(),
}).strict()

// ARTIST
//------------------------------------------------------

export const ArtistIncludeSchema: z.ZodType<Prisma.ArtistInclude> = z.object({
  songs: z.union([z.boolean(),z.lazy(() => SongFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => ArtistCountOutputTypeArgsSchema)]).optional(),
}).strict()

export const ArtistArgsSchema: z.ZodType<Prisma.ArtistDefaultArgs> = z.object({
  select: z.lazy(() => ArtistSelectSchema).optional(),
  include: z.lazy(() => ArtistIncludeSchema).optional(),
}).strict();

export const ArtistCountOutputTypeArgsSchema: z.ZodType<Prisma.ArtistCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => ArtistCountOutputTypeSelectSchema).nullish(),
}).strict();

export const ArtistCountOutputTypeSelectSchema: z.ZodType<Prisma.ArtistCountOutputTypeSelect> = z.object({
  songs: z.boolean().optional(),
}).strict();

export const ArtistSelectSchema: z.ZodType<Prisma.ArtistSelect> = z.object({
  id: z.boolean().optional(),
  name: z.boolean().optional(),
  avatarPath: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  updatedAt: z.boolean().optional(),
  songs: z.union([z.boolean(),z.lazy(() => SongFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => ArtistCountOutputTypeArgsSchema)]).optional(),
}).strict()

// ALBUM
//------------------------------------------------------

export const AlbumIncludeSchema: z.ZodType<Prisma.AlbumInclude> = z.object({
  songs: z.union([z.boolean(),z.lazy(() => AlbumSongFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => AlbumCountOutputTypeArgsSchema)]).optional(),
}).strict()

export const AlbumArgsSchema: z.ZodType<Prisma.AlbumDefaultArgs> = z.object({
  select: z.lazy(() => AlbumSelectSchema).optional(),
  include: z.lazy(() => AlbumIncludeSchema).optional(),
}).strict();

export const AlbumCountOutputTypeArgsSchema: z.ZodType<Prisma.AlbumCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => AlbumCountOutputTypeSelectSchema).nullish(),
}).strict();

export const AlbumCountOutputTypeSelectSchema: z.ZodType<Prisma.AlbumCountOutputTypeSelect> = z.object({
  songs: z.boolean().optional(),
}).strict();

export const AlbumSelectSchema: z.ZodType<Prisma.AlbumSelect> = z.object({
  id: z.boolean().optional(),
  title: z.boolean().optional(),
  albumArtists: z.boolean().optional(),
  coverImagePath: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  updatedAt: z.boolean().optional(),
  songs: z.union([z.boolean(),z.lazy(() => AlbumSongFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => AlbumCountOutputTypeArgsSchema)]).optional(),
}).strict()

// ALBUM SONG
//------------------------------------------------------

export const AlbumSongIncludeSchema: z.ZodType<Prisma.AlbumSongInclude> = z.object({
  song: z.union([z.boolean(),z.lazy(() => SongArgsSchema)]).optional(),
  album: z.union([z.boolean(),z.lazy(() => AlbumArgsSchema)]).optional(),
}).strict()

export const AlbumSongArgsSchema: z.ZodType<Prisma.AlbumSongDefaultArgs> = z.object({
  select: z.lazy(() => AlbumSongSelectSchema).optional(),
  include: z.lazy(() => AlbumSongIncludeSchema).optional(),
}).strict();

export const AlbumSongSelectSchema: z.ZodType<Prisma.AlbumSongSelect> = z.object({
  id: z.boolean().optional(),
  songId: z.boolean().optional(),
  albumId: z.boolean().optional(),
  positionInAlbum: z.boolean().optional(),
  song: z.union([z.boolean(),z.lazy(() => SongArgsSchema)]).optional(),
  album: z.union([z.boolean(),z.lazy(() => AlbumArgsSchema)]).optional(),
}).strict()

// PLAYLIST SONG
//------------------------------------------------------

export const PlaylistSongIncludeSchema: z.ZodType<Prisma.PlaylistSongInclude> = z.object({
  song: z.union([z.boolean(),z.lazy(() => SongArgsSchema)]).optional(),
  playlist: z.union([z.boolean(),z.lazy(() => PlaylistArgsSchema)]).optional(),
}).strict()

export const PlaylistSongArgsSchema: z.ZodType<Prisma.PlaylistSongDefaultArgs> = z.object({
  select: z.lazy(() => PlaylistSongSelectSchema).optional(),
  include: z.lazy(() => PlaylistSongIncludeSchema).optional(),
}).strict();

export const PlaylistSongSelectSchema: z.ZodType<Prisma.PlaylistSongSelect> = z.object({
  id: z.boolean().optional(),
  songId: z.boolean().optional(),
  playlistId: z.boolean().optional(),
  positionInPlaylist: z.boolean().optional(),
  addedAt: z.boolean().optional(),
  song: z.union([z.boolean(),z.lazy(() => SongArgsSchema)]).optional(),
  playlist: z.union([z.boolean(),z.lazy(() => PlaylistArgsSchema)]).optional(),
}).strict()

// PLAYLIST
//------------------------------------------------------

export const PlaylistIncludeSchema: z.ZodType<Prisma.PlaylistInclude> = z.object({
  owner: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
  songs: z.union([z.boolean(),z.lazy(() => PlaylistSongFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => PlaylistCountOutputTypeArgsSchema)]).optional(),
}).strict()

export const PlaylistArgsSchema: z.ZodType<Prisma.PlaylistDefaultArgs> = z.object({
  select: z.lazy(() => PlaylistSelectSchema).optional(),
  include: z.lazy(() => PlaylistIncludeSchema).optional(),
}).strict();

export const PlaylistCountOutputTypeArgsSchema: z.ZodType<Prisma.PlaylistCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => PlaylistCountOutputTypeSelectSchema).nullish(),
}).strict();

export const PlaylistCountOutputTypeSelectSchema: z.ZodType<Prisma.PlaylistCountOutputTypeSelect> = z.object({
  songs: z.boolean().optional(),
}).strict();

export const PlaylistSelectSchema: z.ZodType<Prisma.PlaylistSelect> = z.object({
  id: z.boolean().optional(),
  name: z.boolean().optional(),
  description: z.boolean().optional(),
  ownerId: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  updatedAt: z.boolean().optional(),
  owner: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
  songs: z.union([z.boolean(),z.lazy(() => PlaylistSongFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => PlaylistCountOutputTypeArgsSchema)]).optional(),
}).strict()

// USER
//------------------------------------------------------

export const UserIncludeSchema: z.ZodType<Prisma.UserInclude> = z.object({
  accessTokens: z.union([z.boolean(),z.lazy(() => AccessTokenFindManyArgsSchema)]).optional(),
  playlists: z.union([z.boolean(),z.lazy(() => PlaylistFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => UserCountOutputTypeArgsSchema)]).optional(),
}).strict()

export const UserArgsSchema: z.ZodType<Prisma.UserDefaultArgs> = z.object({
  select: z.lazy(() => UserSelectSchema).optional(),
  include: z.lazy(() => UserIncludeSchema).optional(),
}).strict();

export const UserCountOutputTypeArgsSchema: z.ZodType<Prisma.UserCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => UserCountOutputTypeSelectSchema).nullish(),
}).strict();

export const UserCountOutputTypeSelectSchema: z.ZodType<Prisma.UserCountOutputTypeSelect> = z.object({
  accessTokens: z.boolean().optional(),
  playlists: z.boolean().optional(),
}).strict();

export const UserSelectSchema: z.ZodType<Prisma.UserSelect> = z.object({
  id: z.boolean().optional(),
  userName: z.boolean().optional(),
  displayName: z.boolean().optional(),
  passwordHash: z.boolean().optional(),
  role: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  updatedAt: z.boolean().optional(),
  accessTokens: z.union([z.boolean(),z.lazy(() => AccessTokenFindManyArgsSchema)]).optional(),
  playlists: z.union([z.boolean(),z.lazy(() => PlaylistFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => UserCountOutputTypeArgsSchema)]).optional(),
}).strict()

// ACCESS TOKEN
//------------------------------------------------------

export const AccessTokenIncludeSchema: z.ZodType<Prisma.AccessTokenInclude> = z.object({
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
}).strict()

export const AccessTokenArgsSchema: z.ZodType<Prisma.AccessTokenDefaultArgs> = z.object({
  select: z.lazy(() => AccessTokenSelectSchema).optional(),
  include: z.lazy(() => AccessTokenIncludeSchema).optional(),
}).strict();

export const AccessTokenSelectSchema: z.ZodType<Prisma.AccessTokenSelect> = z.object({
  token: z.boolean().optional(),
  userId: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
}).strict()


/////////////////////////////////////////
// INPUT TYPES
/////////////////////////////////////////

export const MusicProviderWhereInputSchema: z.ZodType<Prisma.MusicProviderWhereInput> = z.object({
  AND: z.union([ z.lazy(() => MusicProviderWhereInputSchema),z.lazy(() => MusicProviderWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => MusicProviderWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MusicProviderWhereInputSchema),z.lazy(() => MusicProviderWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  classId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  options: z.lazy(() => JsonNullableFilterSchema).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  caches: z.lazy(() => MusicCacheListRelationFilterSchema).optional(),
  songs: z.lazy(() => SongListRelationFilterSchema).optional()
}).strict();

export const MusicProviderOrderByWithRelationInputSchema: z.ZodType<Prisma.MusicProviderOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  classId: z.lazy(() => SortOrderSchema).optional(),
  options: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  caches: z.lazy(() => MusicCacheOrderByRelationAggregateInputSchema).optional(),
  songs: z.lazy(() => SongOrderByRelationAggregateInputSchema).optional()
}).strict();

export const MusicProviderWhereUniqueInputSchema: z.ZodType<Prisma.MusicProviderWhereUniqueInput> = z.object({
  id: z.string().uuid()
})
.and(z.object({
  id: z.string().uuid().optional(),
  AND: z.union([ z.lazy(() => MusicProviderWhereInputSchema),z.lazy(() => MusicProviderWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => MusicProviderWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MusicProviderWhereInputSchema),z.lazy(() => MusicProviderWhereInputSchema).array() ]).optional(),
  classId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  options: z.lazy(() => JsonNullableFilterSchema).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  caches: z.lazy(() => MusicCacheListRelationFilterSchema).optional(),
  songs: z.lazy(() => SongListRelationFilterSchema).optional()
}).strict());

export const MusicProviderOrderByWithAggregationInputSchema: z.ZodType<Prisma.MusicProviderOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  classId: z.lazy(() => SortOrderSchema).optional(),
  options: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => MusicProviderCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => MusicProviderMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => MusicProviderMinOrderByAggregateInputSchema).optional()
}).strict();

export const MusicProviderScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.MusicProviderScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => MusicProviderScalarWhereWithAggregatesInputSchema),z.lazy(() => MusicProviderScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => MusicProviderScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MusicProviderScalarWhereWithAggregatesInputSchema),z.lazy(() => MusicProviderScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  classId: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  options: z.lazy(() => JsonNullableWithAggregatesFilterSchema).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const MusicCacheWhereInputSchema: z.ZodType<Prisma.MusicCacheWhereInput> = z.object({
  AND: z.union([ z.lazy(() => MusicCacheWhereInputSchema),z.lazy(() => MusicCacheWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => MusicCacheWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MusicCacheWhereInputSchema),z.lazy(() => MusicCacheWhereInputSchema).array() ]).optional(),
  providerId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  providerToken: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  path: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  provider: z.union([ z.lazy(() => MusicProviderScalarRelationFilterSchema),z.lazy(() => MusicProviderWhereInputSchema) ]).optional(),
}).strict();

export const MusicCacheOrderByWithRelationInputSchema: z.ZodType<Prisma.MusicCacheOrderByWithRelationInput> = z.object({
  providerId: z.lazy(() => SortOrderSchema).optional(),
  providerToken: z.lazy(() => SortOrderSchema).optional(),
  path: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  provider: z.lazy(() => MusicProviderOrderByWithRelationInputSchema).optional()
}).strict();

export const MusicCacheWhereUniqueInputSchema: z.ZodType<Prisma.MusicCacheWhereUniqueInput> = z.object({
  provider_token: z.lazy(() => MusicCacheProvider_tokenCompoundUniqueInputSchema)
})
.and(z.object({
  provider_token: z.lazy(() => MusicCacheProvider_tokenCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => MusicCacheWhereInputSchema),z.lazy(() => MusicCacheWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => MusicCacheWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MusicCacheWhereInputSchema),z.lazy(() => MusicCacheWhereInputSchema).array() ]).optional(),
  providerId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  providerToken: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  path: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  provider: z.union([ z.lazy(() => MusicProviderScalarRelationFilterSchema),z.lazy(() => MusicProviderWhereInputSchema) ]).optional(),
}).strict());

export const MusicCacheOrderByWithAggregationInputSchema: z.ZodType<Prisma.MusicCacheOrderByWithAggregationInput> = z.object({
  providerId: z.lazy(() => SortOrderSchema).optional(),
  providerToken: z.lazy(() => SortOrderSchema).optional(),
  path: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => MusicCacheCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => MusicCacheMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => MusicCacheMinOrderByAggregateInputSchema).optional()
}).strict();

export const MusicCacheScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.MusicCacheScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => MusicCacheScalarWhereWithAggregatesInputSchema),z.lazy(() => MusicCacheScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => MusicCacheScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MusicCacheScalarWhereWithAggregatesInputSchema),z.lazy(() => MusicCacheScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  providerId: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  providerToken: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  path: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const SongWhereInputSchema: z.ZodType<Prisma.SongWhereInput> = z.object({
  AND: z.union([ z.lazy(() => SongWhereInputSchema),z.lazy(() => SongWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => SongWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => SongWhereInputSchema),z.lazy(() => SongWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  providerId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  providerToken: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  title: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  length: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  coverImagePath: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  provider: z.union([ z.lazy(() => MusicProviderScalarRelationFilterSchema),z.lazy(() => MusicProviderWhereInputSchema) ]).optional(),
  artists: z.lazy(() => ArtistListRelationFilterSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongListRelationFilterSchema).optional(),
  asAlbumSong: z.union([ z.lazy(() => AlbumSongNullableScalarRelationFilterSchema),z.lazy(() => AlbumSongWhereInputSchema) ]).optional().nullable(),
}).strict();

export const SongOrderByWithRelationInputSchema: z.ZodType<Prisma.SongOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  providerId: z.lazy(() => SortOrderSchema).optional(),
  providerToken: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  length: z.lazy(() => SortOrderSchema).optional(),
  coverImagePath: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  provider: z.lazy(() => MusicProviderOrderByWithRelationInputSchema).optional(),
  artists: z.lazy(() => ArtistOrderByRelationAggregateInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongOrderByRelationAggregateInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongOrderByWithRelationInputSchema).optional()
}).strict();

export const SongWhereUniqueInputSchema: z.ZodType<Prisma.SongWhereUniqueInput> = z.union([
  z.object({
    id: z.string(),
    provider_token: z.lazy(() => SongProvider_tokenCompoundUniqueInputSchema)
  }),
  z.object({
    id: z.string(),
  }),
  z.object({
    provider_token: z.lazy(() => SongProvider_tokenCompoundUniqueInputSchema),
  }),
])
.and(z.object({
  id: z.string().optional(),
  provider_token: z.lazy(() => SongProvider_tokenCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => SongWhereInputSchema),z.lazy(() => SongWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => SongWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => SongWhereInputSchema),z.lazy(() => SongWhereInputSchema).array() ]).optional(),
  providerId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  providerToken: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  title: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  length: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  coverImagePath: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  provider: z.union([ z.lazy(() => MusicProviderScalarRelationFilterSchema),z.lazy(() => MusicProviderWhereInputSchema) ]).optional(),
  artists: z.lazy(() => ArtistListRelationFilterSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongListRelationFilterSchema).optional(),
  asAlbumSong: z.union([ z.lazy(() => AlbumSongNullableScalarRelationFilterSchema),z.lazy(() => AlbumSongWhereInputSchema) ]).optional().nullable(),
}).strict());

export const SongOrderByWithAggregationInputSchema: z.ZodType<Prisma.SongOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  providerId: z.lazy(() => SortOrderSchema).optional(),
  providerToken: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  length: z.lazy(() => SortOrderSchema).optional(),
  coverImagePath: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => SongCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => SongAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => SongMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => SongMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => SongSumOrderByAggregateInputSchema).optional()
}).strict();

export const SongScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.SongScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => SongScalarWhereWithAggregatesInputSchema),z.lazy(() => SongScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => SongScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => SongScalarWhereWithAggregatesInputSchema),z.lazy(() => SongScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  providerId: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  providerToken: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  title: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  length: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  coverImagePath: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const ArtistWhereInputSchema: z.ZodType<Prisma.ArtistWhereInput> = z.object({
  AND: z.union([ z.lazy(() => ArtistWhereInputSchema),z.lazy(() => ArtistWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => ArtistWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ArtistWhereInputSchema),z.lazy(() => ArtistWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  avatarPath: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  songs: z.lazy(() => SongListRelationFilterSchema).optional()
}).strict();

export const ArtistOrderByWithRelationInputSchema: z.ZodType<Prisma.ArtistOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  avatarPath: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  songs: z.lazy(() => SongOrderByRelationAggregateInputSchema).optional()
}).strict();

export const ArtistWhereUniqueInputSchema: z.ZodType<Prisma.ArtistWhereUniqueInput> = z.object({
  id: z.string()
})
.and(z.object({
  id: z.string().optional(),
  AND: z.union([ z.lazy(() => ArtistWhereInputSchema),z.lazy(() => ArtistWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => ArtistWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ArtistWhereInputSchema),z.lazy(() => ArtistWhereInputSchema).array() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  avatarPath: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  songs: z.lazy(() => SongListRelationFilterSchema).optional()
}).strict());

export const ArtistOrderByWithAggregationInputSchema: z.ZodType<Prisma.ArtistOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  avatarPath: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => ArtistCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => ArtistMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => ArtistMinOrderByAggregateInputSchema).optional()
}).strict();

export const ArtistScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.ArtistScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => ArtistScalarWhereWithAggregatesInputSchema),z.lazy(() => ArtistScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => ArtistScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ArtistScalarWhereWithAggregatesInputSchema),z.lazy(() => ArtistScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  name: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  avatarPath: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const AlbumWhereInputSchema: z.ZodType<Prisma.AlbumWhereInput> = z.object({
  AND: z.union([ z.lazy(() => AlbumWhereInputSchema),z.lazy(() => AlbumWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AlbumWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AlbumWhereInputSchema),z.lazy(() => AlbumWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  title: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  albumArtists: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  coverImagePath: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  songs: z.lazy(() => AlbumSongListRelationFilterSchema).optional()
}).strict();

export const AlbumOrderByWithRelationInputSchema: z.ZodType<Prisma.AlbumOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  albumArtists: z.lazy(() => SortOrderSchema).optional(),
  coverImagePath: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  songs: z.lazy(() => AlbumSongOrderByRelationAggregateInputSchema).optional()
}).strict();

export const AlbumWhereUniqueInputSchema: z.ZodType<Prisma.AlbumWhereUniqueInput> = z.object({
  id: z.string()
})
.and(z.object({
  id: z.string().optional(),
  AND: z.union([ z.lazy(() => AlbumWhereInputSchema),z.lazy(() => AlbumWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AlbumWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AlbumWhereInputSchema),z.lazy(() => AlbumWhereInputSchema).array() ]).optional(),
  title: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  albumArtists: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  coverImagePath: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  songs: z.lazy(() => AlbumSongListRelationFilterSchema).optional()
}).strict());

export const AlbumOrderByWithAggregationInputSchema: z.ZodType<Prisma.AlbumOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  albumArtists: z.lazy(() => SortOrderSchema).optional(),
  coverImagePath: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => AlbumCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => AlbumMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => AlbumMinOrderByAggregateInputSchema).optional()
}).strict();

export const AlbumScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.AlbumScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => AlbumScalarWhereWithAggregatesInputSchema),z.lazy(() => AlbumScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => AlbumScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AlbumScalarWhereWithAggregatesInputSchema),z.lazy(() => AlbumScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  title: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  albumArtists: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  coverImagePath: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const AlbumSongWhereInputSchema: z.ZodType<Prisma.AlbumSongWhereInput> = z.object({
  AND: z.union([ z.lazy(() => AlbumSongWhereInputSchema),z.lazy(() => AlbumSongWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AlbumSongWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AlbumSongWhereInputSchema),z.lazy(() => AlbumSongWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  songId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  albumId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  positionInAlbum: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  song: z.union([ z.lazy(() => SongScalarRelationFilterSchema),z.lazy(() => SongWhereInputSchema) ]).optional(),
  album: z.union([ z.lazy(() => AlbumScalarRelationFilterSchema),z.lazy(() => AlbumWhereInputSchema) ]).optional(),
}).strict();

export const AlbumSongOrderByWithRelationInputSchema: z.ZodType<Prisma.AlbumSongOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  songId: z.lazy(() => SortOrderSchema).optional(),
  albumId: z.lazy(() => SortOrderSchema).optional(),
  positionInAlbum: z.lazy(() => SortOrderSchema).optional(),
  song: z.lazy(() => SongOrderByWithRelationInputSchema).optional(),
  album: z.lazy(() => AlbumOrderByWithRelationInputSchema).optional()
}).strict();

export const AlbumSongWhereUniqueInputSchema: z.ZodType<Prisma.AlbumSongWhereUniqueInput> = z.union([
  z.object({
    id: z.string().uuid(),
    songId: z.string(),
    albumId_positionInAlbum: z.lazy(() => AlbumSongAlbumIdPositionInAlbumCompoundUniqueInputSchema)
  }),
  z.object({
    id: z.string().uuid(),
    songId: z.string(),
  }),
  z.object({
    id: z.string().uuid(),
    albumId_positionInAlbum: z.lazy(() => AlbumSongAlbumIdPositionInAlbumCompoundUniqueInputSchema),
  }),
  z.object({
    id: z.string().uuid(),
  }),
  z.object({
    songId: z.string(),
    albumId_positionInAlbum: z.lazy(() => AlbumSongAlbumIdPositionInAlbumCompoundUniqueInputSchema),
  }),
  z.object({
    songId: z.string(),
  }),
  z.object({
    albumId_positionInAlbum: z.lazy(() => AlbumSongAlbumIdPositionInAlbumCompoundUniqueInputSchema),
  }),
])
.and(z.object({
  id: z.string().uuid().optional(),
  songId: z.string().optional(),
  albumId_positionInAlbum: z.lazy(() => AlbumSongAlbumIdPositionInAlbumCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => AlbumSongWhereInputSchema),z.lazy(() => AlbumSongWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AlbumSongWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AlbumSongWhereInputSchema),z.lazy(() => AlbumSongWhereInputSchema).array() ]).optional(),
  albumId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  positionInAlbum: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  song: z.union([ z.lazy(() => SongScalarRelationFilterSchema),z.lazy(() => SongWhereInputSchema) ]).optional(),
  album: z.union([ z.lazy(() => AlbumScalarRelationFilterSchema),z.lazy(() => AlbumWhereInputSchema) ]).optional(),
}).strict());

export const AlbumSongOrderByWithAggregationInputSchema: z.ZodType<Prisma.AlbumSongOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  songId: z.lazy(() => SortOrderSchema).optional(),
  albumId: z.lazy(() => SortOrderSchema).optional(),
  positionInAlbum: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => AlbumSongCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => AlbumSongAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => AlbumSongMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => AlbumSongMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => AlbumSongSumOrderByAggregateInputSchema).optional()
}).strict();

export const AlbumSongScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.AlbumSongScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => AlbumSongScalarWhereWithAggregatesInputSchema),z.lazy(() => AlbumSongScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => AlbumSongScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AlbumSongScalarWhereWithAggregatesInputSchema),z.lazy(() => AlbumSongScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  songId: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  albumId: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  positionInAlbum: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
}).strict();

export const PlaylistSongWhereInputSchema: z.ZodType<Prisma.PlaylistSongWhereInput> = z.object({
  AND: z.union([ z.lazy(() => PlaylistSongWhereInputSchema),z.lazy(() => PlaylistSongWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => PlaylistSongWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => PlaylistSongWhereInputSchema),z.lazy(() => PlaylistSongWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  songId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  playlistId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  positionInPlaylist: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  addedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  song: z.union([ z.lazy(() => SongScalarRelationFilterSchema),z.lazy(() => SongWhereInputSchema) ]).optional(),
  playlist: z.union([ z.lazy(() => PlaylistScalarRelationFilterSchema),z.lazy(() => PlaylistWhereInputSchema) ]).optional(),
}).strict();

export const PlaylistSongOrderByWithRelationInputSchema: z.ZodType<Prisma.PlaylistSongOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  songId: z.lazy(() => SortOrderSchema).optional(),
  playlistId: z.lazy(() => SortOrderSchema).optional(),
  positionInPlaylist: z.lazy(() => SortOrderSchema).optional(),
  addedAt: z.lazy(() => SortOrderSchema).optional(),
  song: z.lazy(() => SongOrderByWithRelationInputSchema).optional(),
  playlist: z.lazy(() => PlaylistOrderByWithRelationInputSchema).optional()
}).strict();

export const PlaylistSongWhereUniqueInputSchema: z.ZodType<Prisma.PlaylistSongWhereUniqueInput> = z.union([
  z.object({
    id: z.string().uuid(),
    playlistId_positionInPlaylist: z.lazy(() => PlaylistSongPlaylistIdPositionInPlaylistCompoundUniqueInputSchema)
  }),
  z.object({
    id: z.string().uuid(),
  }),
  z.object({
    playlistId_positionInPlaylist: z.lazy(() => PlaylistSongPlaylistIdPositionInPlaylistCompoundUniqueInputSchema),
  }),
])
.and(z.object({
  id: z.string().uuid().optional(),
  playlistId_positionInPlaylist: z.lazy(() => PlaylistSongPlaylistIdPositionInPlaylistCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => PlaylistSongWhereInputSchema),z.lazy(() => PlaylistSongWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => PlaylistSongWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => PlaylistSongWhereInputSchema),z.lazy(() => PlaylistSongWhereInputSchema).array() ]).optional(),
  songId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  playlistId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  positionInPlaylist: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  addedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  song: z.union([ z.lazy(() => SongScalarRelationFilterSchema),z.lazy(() => SongWhereInputSchema) ]).optional(),
  playlist: z.union([ z.lazy(() => PlaylistScalarRelationFilterSchema),z.lazy(() => PlaylistWhereInputSchema) ]).optional(),
}).strict());

export const PlaylistSongOrderByWithAggregationInputSchema: z.ZodType<Prisma.PlaylistSongOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  songId: z.lazy(() => SortOrderSchema).optional(),
  playlistId: z.lazy(() => SortOrderSchema).optional(),
  positionInPlaylist: z.lazy(() => SortOrderSchema).optional(),
  addedAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => PlaylistSongCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => PlaylistSongAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => PlaylistSongMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => PlaylistSongMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => PlaylistSongSumOrderByAggregateInputSchema).optional()
}).strict();

export const PlaylistSongScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.PlaylistSongScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => PlaylistSongScalarWhereWithAggregatesInputSchema),z.lazy(() => PlaylistSongScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => PlaylistSongScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => PlaylistSongScalarWhereWithAggregatesInputSchema),z.lazy(() => PlaylistSongScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  songId: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  playlistId: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  positionInPlaylist: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  addedAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const PlaylistWhereInputSchema: z.ZodType<Prisma.PlaylistWhereInput> = z.object({
  AND: z.union([ z.lazy(() => PlaylistWhereInputSchema),z.lazy(() => PlaylistWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => PlaylistWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => PlaylistWhereInputSchema),z.lazy(() => PlaylistWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  description: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  ownerId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  owner: z.union([ z.lazy(() => UserScalarRelationFilterSchema),z.lazy(() => UserWhereInputSchema) ]).optional(),
  songs: z.lazy(() => PlaylistSongListRelationFilterSchema).optional()
}).strict();

export const PlaylistOrderByWithRelationInputSchema: z.ZodType<Prisma.PlaylistOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  description: z.lazy(() => SortOrderSchema).optional(),
  ownerId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  owner: z.lazy(() => UserOrderByWithRelationInputSchema).optional(),
  songs: z.lazy(() => PlaylistSongOrderByRelationAggregateInputSchema).optional()
}).strict();

export const PlaylistWhereUniqueInputSchema: z.ZodType<Prisma.PlaylistWhereUniqueInput> = z.object({
  id: z.string().uuid()
})
.and(z.object({
  id: z.string().uuid().optional(),
  AND: z.union([ z.lazy(() => PlaylistWhereInputSchema),z.lazy(() => PlaylistWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => PlaylistWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => PlaylistWhereInputSchema),z.lazy(() => PlaylistWhereInputSchema).array() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  description: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  ownerId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  owner: z.union([ z.lazy(() => UserScalarRelationFilterSchema),z.lazy(() => UserWhereInputSchema) ]).optional(),
  songs: z.lazy(() => PlaylistSongListRelationFilterSchema).optional()
}).strict());

export const PlaylistOrderByWithAggregationInputSchema: z.ZodType<Prisma.PlaylistOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  description: z.lazy(() => SortOrderSchema).optional(),
  ownerId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => PlaylistCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => PlaylistMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => PlaylistMinOrderByAggregateInputSchema).optional()
}).strict();

export const PlaylistScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.PlaylistScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => PlaylistScalarWhereWithAggregatesInputSchema),z.lazy(() => PlaylistScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => PlaylistScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => PlaylistScalarWhereWithAggregatesInputSchema),z.lazy(() => PlaylistScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  name: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  description: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  ownerId: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const UserWhereInputSchema: z.ZodType<Prisma.UserWhereInput> = z.object({
  AND: z.union([ z.lazy(() => UserWhereInputSchema),z.lazy(() => UserWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserWhereInputSchema),z.lazy(() => UserWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  userName: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  displayName: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  passwordHash: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  role: z.union([ z.lazy(() => EnumRoleFilterSchema),z.lazy(() => RoleSchema) ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  accessTokens: z.lazy(() => AccessTokenListRelationFilterSchema).optional(),
  playlists: z.lazy(() => PlaylistListRelationFilterSchema).optional()
}).strict();

export const UserOrderByWithRelationInputSchema: z.ZodType<Prisma.UserOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  userName: z.lazy(() => SortOrderSchema).optional(),
  displayName: z.lazy(() => SortOrderSchema).optional(),
  passwordHash: z.lazy(() => SortOrderSchema).optional(),
  role: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  accessTokens: z.lazy(() => AccessTokenOrderByRelationAggregateInputSchema).optional(),
  playlists: z.lazy(() => PlaylistOrderByRelationAggregateInputSchema).optional()
}).strict();

export const UserWhereUniqueInputSchema: z.ZodType<Prisma.UserWhereUniqueInput> = z.union([
  z.object({
    id: z.string().uuid(),
    userName: z.string(),
    displayName: z.string()
  }),
  z.object({
    id: z.string().uuid(),
    userName: z.string(),
  }),
  z.object({
    id: z.string().uuid(),
    displayName: z.string(),
  }),
  z.object({
    id: z.string().uuid(),
  }),
  z.object({
    userName: z.string(),
    displayName: z.string(),
  }),
  z.object({
    userName: z.string(),
  }),
  z.object({
    displayName: z.string(),
  }),
])
.and(z.object({
  id: z.string().uuid().optional(),
  userName: z.string().optional(),
  displayName: z.string().optional(),
  AND: z.union([ z.lazy(() => UserWhereInputSchema),z.lazy(() => UserWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserWhereInputSchema),z.lazy(() => UserWhereInputSchema).array() ]).optional(),
  passwordHash: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  role: z.union([ z.lazy(() => EnumRoleFilterSchema),z.lazy(() => RoleSchema) ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  accessTokens: z.lazy(() => AccessTokenListRelationFilterSchema).optional(),
  playlists: z.lazy(() => PlaylistListRelationFilterSchema).optional()
}).strict());

export const UserOrderByWithAggregationInputSchema: z.ZodType<Prisma.UserOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  userName: z.lazy(() => SortOrderSchema).optional(),
  displayName: z.lazy(() => SortOrderSchema).optional(),
  passwordHash: z.lazy(() => SortOrderSchema).optional(),
  role: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => UserCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => UserMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => UserMinOrderByAggregateInputSchema).optional()
}).strict();

export const UserScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.UserScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => UserScalarWhereWithAggregatesInputSchema),z.lazy(() => UserScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserScalarWhereWithAggregatesInputSchema),z.lazy(() => UserScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  userName: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  displayName: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  passwordHash: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  role: z.union([ z.lazy(() => EnumRoleWithAggregatesFilterSchema),z.lazy(() => RoleSchema) ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const AccessTokenWhereInputSchema: z.ZodType<Prisma.AccessTokenWhereInput> = z.object({
  AND: z.union([ z.lazy(() => AccessTokenWhereInputSchema),z.lazy(() => AccessTokenWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AccessTokenWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AccessTokenWhereInputSchema),z.lazy(() => AccessTokenWhereInputSchema).array() ]).optional(),
  token: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  userId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  user: z.union([ z.lazy(() => UserScalarRelationFilterSchema),z.lazy(() => UserWhereInputSchema) ]).optional(),
}).strict();

export const AccessTokenOrderByWithRelationInputSchema: z.ZodType<Prisma.AccessTokenOrderByWithRelationInput> = z.object({
  token: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  user: z.lazy(() => UserOrderByWithRelationInputSchema).optional()
}).strict();

export const AccessTokenWhereUniqueInputSchema: z.ZodType<Prisma.AccessTokenWhereUniqueInput> = z.object({
  token: z.string()
})
.and(z.object({
  token: z.string().optional(),
  AND: z.union([ z.lazy(() => AccessTokenWhereInputSchema),z.lazy(() => AccessTokenWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AccessTokenWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AccessTokenWhereInputSchema),z.lazy(() => AccessTokenWhereInputSchema).array() ]).optional(),
  userId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  user: z.union([ z.lazy(() => UserScalarRelationFilterSchema),z.lazy(() => UserWhereInputSchema) ]).optional(),
}).strict());

export const AccessTokenOrderByWithAggregationInputSchema: z.ZodType<Prisma.AccessTokenOrderByWithAggregationInput> = z.object({
  token: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => AccessTokenCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => AccessTokenMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => AccessTokenMinOrderByAggregateInputSchema).optional()
}).strict();

export const AccessTokenScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.AccessTokenScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => AccessTokenScalarWhereWithAggregatesInputSchema),z.lazy(() => AccessTokenScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => AccessTokenScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AccessTokenScalarWhereWithAggregatesInputSchema),z.lazy(() => AccessTokenScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  token: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  userId: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const MusicProviderCreateInputSchema: z.ZodType<Prisma.MusicProviderCreateInput> = z.object({
  id: z.string().uuid().optional(),
  classId: z.string(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  caches: z.lazy(() => MusicCacheCreateNestedManyWithoutProviderInputSchema).optional(),
  songs: z.lazy(() => SongCreateNestedManyWithoutProviderInputSchema).optional()
}).strict();

export const MusicProviderUncheckedCreateInputSchema: z.ZodType<Prisma.MusicProviderUncheckedCreateInput> = z.object({
  id: z.string().uuid().optional(),
  classId: z.string(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  caches: z.lazy(() => MusicCacheUncheckedCreateNestedManyWithoutProviderInputSchema).optional(),
  songs: z.lazy(() => SongUncheckedCreateNestedManyWithoutProviderInputSchema).optional()
}).strict();

export const MusicProviderUpdateInputSchema: z.ZodType<Prisma.MusicProviderUpdateInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  classId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  caches: z.lazy(() => MusicCacheUpdateManyWithoutProviderNestedInputSchema).optional(),
  songs: z.lazy(() => SongUpdateManyWithoutProviderNestedInputSchema).optional()
}).strict();

export const MusicProviderUncheckedUpdateInputSchema: z.ZodType<Prisma.MusicProviderUncheckedUpdateInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  classId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  caches: z.lazy(() => MusicCacheUncheckedUpdateManyWithoutProviderNestedInputSchema).optional(),
  songs: z.lazy(() => SongUncheckedUpdateManyWithoutProviderNestedInputSchema).optional()
}).strict();

export const MusicProviderCreateManyInputSchema: z.ZodType<Prisma.MusicProviderCreateManyInput> = z.object({
  id: z.string().uuid().optional(),
  classId: z.string(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const MusicProviderUpdateManyMutationInputSchema: z.ZodType<Prisma.MusicProviderUpdateManyMutationInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  classId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const MusicProviderUncheckedUpdateManyInputSchema: z.ZodType<Prisma.MusicProviderUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  classId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const MusicCacheCreateInputSchema: z.ZodType<Prisma.MusicCacheCreateInput> = z.object({
  providerToken: z.string(),
  path: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  provider: z.lazy(() => MusicProviderCreateNestedOneWithoutCachesInputSchema)
}).strict();

export const MusicCacheUncheckedCreateInputSchema: z.ZodType<Prisma.MusicCacheUncheckedCreateInput> = z.object({
  providerId: z.string(),
  providerToken: z.string(),
  path: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const MusicCacheUpdateInputSchema: z.ZodType<Prisma.MusicCacheUpdateInput> = z.object({
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  path: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  provider: z.lazy(() => MusicProviderUpdateOneRequiredWithoutCachesNestedInputSchema).optional()
}).strict();

export const MusicCacheUncheckedUpdateInputSchema: z.ZodType<Prisma.MusicCacheUncheckedUpdateInput> = z.object({
  providerId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  path: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const MusicCacheCreateManyInputSchema: z.ZodType<Prisma.MusicCacheCreateManyInput> = z.object({
  providerId: z.string(),
  providerToken: z.string(),
  path: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const MusicCacheUpdateManyMutationInputSchema: z.ZodType<Prisma.MusicCacheUpdateManyMutationInput> = z.object({
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  path: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const MusicCacheUncheckedUpdateManyInputSchema: z.ZodType<Prisma.MusicCacheUncheckedUpdateManyInput> = z.object({
  providerId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  path: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const SongCreateInputSchema: z.ZodType<Prisma.SongCreateInput> = z.object({
  id: z.string(),
  providerToken: z.string(),
  title: z.string(),
  length: z.number().int(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  provider: z.lazy(() => MusicProviderCreateNestedOneWithoutSongsInputSchema),
  artists: z.lazy(() => ArtistCreateNestedManyWithoutSongsInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongCreateNestedManyWithoutSongInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongCreateNestedOneWithoutSongInputSchema).optional()
}).strict();

export const SongUncheckedCreateInputSchema: z.ZodType<Prisma.SongUncheckedCreateInput> = z.object({
  id: z.string(),
  providerId: z.string(),
  providerToken: z.string(),
  title: z.string(),
  length: z.number().int(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  artists: z.lazy(() => ArtistUncheckedCreateNestedManyWithoutSongsInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongUncheckedCreateNestedManyWithoutSongInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongUncheckedCreateNestedOneWithoutSongInputSchema).optional()
}).strict();

export const SongUpdateInputSchema: z.ZodType<Prisma.SongUpdateInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  provider: z.lazy(() => MusicProviderUpdateOneRequiredWithoutSongsNestedInputSchema).optional(),
  artists: z.lazy(() => ArtistUpdateManyWithoutSongsNestedInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongUpdateManyWithoutSongNestedInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongUpdateOneWithoutSongNestedInputSchema).optional()
}).strict();

export const SongUncheckedUpdateInputSchema: z.ZodType<Prisma.SongUncheckedUpdateInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  artists: z.lazy(() => ArtistUncheckedUpdateManyWithoutSongsNestedInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongUncheckedUpdateManyWithoutSongNestedInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongUncheckedUpdateOneWithoutSongNestedInputSchema).optional()
}).strict();

export const SongCreateManyInputSchema: z.ZodType<Prisma.SongCreateManyInput> = z.object({
  id: z.string(),
  providerId: z.string(),
  providerToken: z.string(),
  title: z.string(),
  length: z.number().int(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const SongUpdateManyMutationInputSchema: z.ZodType<Prisma.SongUpdateManyMutationInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const SongUncheckedUpdateManyInputSchema: z.ZodType<Prisma.SongUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const ArtistCreateInputSchema: z.ZodType<Prisma.ArtistCreateInput> = z.object({
  id: z.string(),
  name: z.string(),
  avatarPath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  songs: z.lazy(() => SongCreateNestedManyWithoutArtistsInputSchema).optional()
}).strict();

export const ArtistUncheckedCreateInputSchema: z.ZodType<Prisma.ArtistUncheckedCreateInput> = z.object({
  id: z.string(),
  name: z.string(),
  avatarPath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  songs: z.lazy(() => SongUncheckedCreateNestedManyWithoutArtistsInputSchema).optional()
}).strict();

export const ArtistUpdateInputSchema: z.ZodType<Prisma.ArtistUpdateInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  avatarPath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  songs: z.lazy(() => SongUpdateManyWithoutArtistsNestedInputSchema).optional()
}).strict();

export const ArtistUncheckedUpdateInputSchema: z.ZodType<Prisma.ArtistUncheckedUpdateInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  avatarPath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  songs: z.lazy(() => SongUncheckedUpdateManyWithoutArtistsNestedInputSchema).optional()
}).strict();

export const ArtistCreateManyInputSchema: z.ZodType<Prisma.ArtistCreateManyInput> = z.object({
  id: z.string(),
  name: z.string(),
  avatarPath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const ArtistUpdateManyMutationInputSchema: z.ZodType<Prisma.ArtistUpdateManyMutationInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  avatarPath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const ArtistUncheckedUpdateManyInputSchema: z.ZodType<Prisma.ArtistUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  avatarPath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AlbumCreateInputSchema: z.ZodType<Prisma.AlbumCreateInput> = z.object({
  id: z.string(),
  title: z.string(),
  albumArtists: z.string(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  songs: z.lazy(() => AlbumSongCreateNestedManyWithoutAlbumInputSchema).optional()
}).strict();

export const AlbumUncheckedCreateInputSchema: z.ZodType<Prisma.AlbumUncheckedCreateInput> = z.object({
  id: z.string(),
  title: z.string(),
  albumArtists: z.string(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  songs: z.lazy(() => AlbumSongUncheckedCreateNestedManyWithoutAlbumInputSchema).optional()
}).strict();

export const AlbumUpdateInputSchema: z.ZodType<Prisma.AlbumUpdateInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  albumArtists: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  songs: z.lazy(() => AlbumSongUpdateManyWithoutAlbumNestedInputSchema).optional()
}).strict();

export const AlbumUncheckedUpdateInputSchema: z.ZodType<Prisma.AlbumUncheckedUpdateInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  albumArtists: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  songs: z.lazy(() => AlbumSongUncheckedUpdateManyWithoutAlbumNestedInputSchema).optional()
}).strict();

export const AlbumCreateManyInputSchema: z.ZodType<Prisma.AlbumCreateManyInput> = z.object({
  id: z.string(),
  title: z.string(),
  albumArtists: z.string(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const AlbumUpdateManyMutationInputSchema: z.ZodType<Prisma.AlbumUpdateManyMutationInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  albumArtists: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AlbumUncheckedUpdateManyInputSchema: z.ZodType<Prisma.AlbumUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  albumArtists: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AlbumSongCreateInputSchema: z.ZodType<Prisma.AlbumSongCreateInput> = z.object({
  id: z.string().uuid().optional(),
  positionInAlbum: z.number().int(),
  song: z.lazy(() => SongCreateNestedOneWithoutAsAlbumSongInputSchema),
  album: z.lazy(() => AlbumCreateNestedOneWithoutSongsInputSchema)
}).strict();

export const AlbumSongUncheckedCreateInputSchema: z.ZodType<Prisma.AlbumSongUncheckedCreateInput> = z.object({
  id: z.string().uuid().optional(),
  songId: z.string(),
  albumId: z.string(),
  positionInAlbum: z.number().int()
}).strict();

export const AlbumSongUpdateInputSchema: z.ZodType<Prisma.AlbumSongUpdateInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInAlbum: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  song: z.lazy(() => SongUpdateOneRequiredWithoutAsAlbumSongNestedInputSchema).optional(),
  album: z.lazy(() => AlbumUpdateOneRequiredWithoutSongsNestedInputSchema).optional()
}).strict();

export const AlbumSongUncheckedUpdateInputSchema: z.ZodType<Prisma.AlbumSongUncheckedUpdateInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  songId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  albumId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInAlbum: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AlbumSongCreateManyInputSchema: z.ZodType<Prisma.AlbumSongCreateManyInput> = z.object({
  id: z.string().uuid().optional(),
  songId: z.string(),
  albumId: z.string(),
  positionInAlbum: z.number().int()
}).strict();

export const AlbumSongUpdateManyMutationInputSchema: z.ZodType<Prisma.AlbumSongUpdateManyMutationInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInAlbum: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AlbumSongUncheckedUpdateManyInputSchema: z.ZodType<Prisma.AlbumSongUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  songId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  albumId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInAlbum: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const PlaylistSongCreateInputSchema: z.ZodType<Prisma.PlaylistSongCreateInput> = z.object({
  id: z.string().uuid().optional(),
  positionInPlaylist: z.number().int(),
  addedAt: z.coerce.date().optional(),
  song: z.lazy(() => SongCreateNestedOneWithoutAsPlaylistSongsInputSchema),
  playlist: z.lazy(() => PlaylistCreateNestedOneWithoutSongsInputSchema)
}).strict();

export const PlaylistSongUncheckedCreateInputSchema: z.ZodType<Prisma.PlaylistSongUncheckedCreateInput> = z.object({
  id: z.string().uuid().optional(),
  songId: z.string(),
  playlistId: z.string(),
  positionInPlaylist: z.number().int(),
  addedAt: z.coerce.date().optional()
}).strict();

export const PlaylistSongUpdateInputSchema: z.ZodType<Prisma.PlaylistSongUpdateInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInPlaylist: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  song: z.lazy(() => SongUpdateOneRequiredWithoutAsPlaylistSongsNestedInputSchema).optional(),
  playlist: z.lazy(() => PlaylistUpdateOneRequiredWithoutSongsNestedInputSchema).optional()
}).strict();

export const PlaylistSongUncheckedUpdateInputSchema: z.ZodType<Prisma.PlaylistSongUncheckedUpdateInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  songId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  playlistId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInPlaylist: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const PlaylistSongCreateManyInputSchema: z.ZodType<Prisma.PlaylistSongCreateManyInput> = z.object({
  id: z.string().uuid().optional(),
  songId: z.string(),
  playlistId: z.string(),
  positionInPlaylist: z.number().int(),
  addedAt: z.coerce.date().optional()
}).strict();

export const PlaylistSongUpdateManyMutationInputSchema: z.ZodType<Prisma.PlaylistSongUpdateManyMutationInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInPlaylist: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const PlaylistSongUncheckedUpdateManyInputSchema: z.ZodType<Prisma.PlaylistSongUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  songId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  playlistId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInPlaylist: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const PlaylistCreateInputSchema: z.ZodType<Prisma.PlaylistCreateInput> = z.object({
  id: z.string().uuid().optional(),
  name: z.string(),
  description: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  owner: z.lazy(() => UserCreateNestedOneWithoutPlaylistsInputSchema),
  songs: z.lazy(() => PlaylistSongCreateNestedManyWithoutPlaylistInputSchema).optional()
}).strict();

export const PlaylistUncheckedCreateInputSchema: z.ZodType<Prisma.PlaylistUncheckedCreateInput> = z.object({
  id: z.string().uuid().optional(),
  name: z.string(),
  description: z.string().optional(),
  ownerId: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  songs: z.lazy(() => PlaylistSongUncheckedCreateNestedManyWithoutPlaylistInputSchema).optional()
}).strict();

export const PlaylistUpdateInputSchema: z.ZodType<Prisma.PlaylistUpdateInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  description: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  owner: z.lazy(() => UserUpdateOneRequiredWithoutPlaylistsNestedInputSchema).optional(),
  songs: z.lazy(() => PlaylistSongUpdateManyWithoutPlaylistNestedInputSchema).optional()
}).strict();

export const PlaylistUncheckedUpdateInputSchema: z.ZodType<Prisma.PlaylistUncheckedUpdateInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  description: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  ownerId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  songs: z.lazy(() => PlaylistSongUncheckedUpdateManyWithoutPlaylistNestedInputSchema).optional()
}).strict();

export const PlaylistCreateManyInputSchema: z.ZodType<Prisma.PlaylistCreateManyInput> = z.object({
  id: z.string().uuid().optional(),
  name: z.string(),
  description: z.string().optional(),
  ownerId: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const PlaylistUpdateManyMutationInputSchema: z.ZodType<Prisma.PlaylistUpdateManyMutationInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  description: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const PlaylistUncheckedUpdateManyInputSchema: z.ZodType<Prisma.PlaylistUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  description: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  ownerId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const UserCreateInputSchema: z.ZodType<Prisma.UserCreateInput> = z.object({
  id: z.string().uuid().optional(),
  userName: z.string(),
  displayName: z.string(),
  passwordHash: z.string(),
  role: z.lazy(() => RoleSchema),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  accessTokens: z.lazy(() => AccessTokenCreateNestedManyWithoutUserInputSchema).optional(),
  playlists: z.lazy(() => PlaylistCreateNestedManyWithoutOwnerInputSchema).optional()
}).strict();

export const UserUncheckedCreateInputSchema: z.ZodType<Prisma.UserUncheckedCreateInput> = z.object({
  id: z.string().uuid().optional(),
  userName: z.string(),
  displayName: z.string(),
  passwordHash: z.string(),
  role: z.lazy(() => RoleSchema),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  accessTokens: z.lazy(() => AccessTokenUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  playlists: z.lazy(() => PlaylistUncheckedCreateNestedManyWithoutOwnerInputSchema).optional()
}).strict();

export const UserUpdateInputSchema: z.ZodType<Prisma.UserUpdateInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  displayName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  passwordHash: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  role: z.union([ z.lazy(() => RoleSchema),z.lazy(() => EnumRoleFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  accessTokens: z.lazy(() => AccessTokenUpdateManyWithoutUserNestedInputSchema).optional(),
  playlists: z.lazy(() => PlaylistUpdateManyWithoutOwnerNestedInputSchema).optional()
}).strict();

export const UserUncheckedUpdateInputSchema: z.ZodType<Prisma.UserUncheckedUpdateInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  displayName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  passwordHash: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  role: z.union([ z.lazy(() => RoleSchema),z.lazy(() => EnumRoleFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  accessTokens: z.lazy(() => AccessTokenUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  playlists: z.lazy(() => PlaylistUncheckedUpdateManyWithoutOwnerNestedInputSchema).optional()
}).strict();

export const UserCreateManyInputSchema: z.ZodType<Prisma.UserCreateManyInput> = z.object({
  id: z.string().uuid().optional(),
  userName: z.string(),
  displayName: z.string(),
  passwordHash: z.string(),
  role: z.lazy(() => RoleSchema),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const UserUpdateManyMutationInputSchema: z.ZodType<Prisma.UserUpdateManyMutationInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  displayName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  passwordHash: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  role: z.union([ z.lazy(() => RoleSchema),z.lazy(() => EnumRoleFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const UserUncheckedUpdateManyInputSchema: z.ZodType<Prisma.UserUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  displayName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  passwordHash: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  role: z.union([ z.lazy(() => RoleSchema),z.lazy(() => EnumRoleFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AccessTokenCreateInputSchema: z.ZodType<Prisma.AccessTokenCreateInput> = z.object({
  token: z.string(),
  createdAt: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutAccessTokensInputSchema)
}).strict();

export const AccessTokenUncheckedCreateInputSchema: z.ZodType<Prisma.AccessTokenUncheckedCreateInput> = z.object({
  token: z.string(),
  userId: z.string(),
  createdAt: z.coerce.date().optional()
}).strict();

export const AccessTokenUpdateInputSchema: z.ZodType<Prisma.AccessTokenUpdateInput> = z.object({
  token: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutAccessTokensNestedInputSchema).optional()
}).strict();

export const AccessTokenUncheckedUpdateInputSchema: z.ZodType<Prisma.AccessTokenUncheckedUpdateInput> = z.object({
  token: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AccessTokenCreateManyInputSchema: z.ZodType<Prisma.AccessTokenCreateManyInput> = z.object({
  token: z.string(),
  userId: z.string(),
  createdAt: z.coerce.date().optional()
}).strict();

export const AccessTokenUpdateManyMutationInputSchema: z.ZodType<Prisma.AccessTokenUpdateManyMutationInput> = z.object({
  token: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AccessTokenUncheckedUpdateManyInputSchema: z.ZodType<Prisma.AccessTokenUncheckedUpdateManyInput> = z.object({
  token: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const UuidFilterSchema: z.ZodType<Prisma.UuidFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedUuidFilterSchema) ]).optional(),
}).strict();

export const JsonNullableFilterSchema: z.ZodType<Prisma.JsonNullableFilter> = z.object({
  equals: InputJsonValueSchema.optional(),
  path: z.string().array().optional(),
  string_contains: z.string().optional(),
  string_starts_with: z.string().optional(),
  string_ends_with: z.string().optional(),
  array_contains: InputJsonValueSchema.optional().nullable(),
  array_starts_with: InputJsonValueSchema.optional().nullable(),
  array_ends_with: InputJsonValueSchema.optional().nullable(),
  lt: InputJsonValueSchema.optional(),
  lte: InputJsonValueSchema.optional(),
  gt: InputJsonValueSchema.optional(),
  gte: InputJsonValueSchema.optional(),
  not: InputJsonValueSchema.optional()
}).strict();

export const DateTimeFilterSchema: z.ZodType<Prisma.DateTimeFilter> = z.object({
  equals: z.coerce.date().optional(),
  in: z.coerce.date().array().optional(),
  notIn: z.coerce.date().array().optional(),
  lt: z.coerce.date().optional(),
  lte: z.coerce.date().optional(),
  gt: z.coerce.date().optional(),
  gte: z.coerce.date().optional(),
  not: z.union([ z.coerce.date(),z.lazy(() => NestedDateTimeFilterSchema) ]).optional(),
}).strict();

export const MusicCacheListRelationFilterSchema: z.ZodType<Prisma.MusicCacheListRelationFilter> = z.object({
  every: z.lazy(() => MusicCacheWhereInputSchema).optional(),
  some: z.lazy(() => MusicCacheWhereInputSchema).optional(),
  none: z.lazy(() => MusicCacheWhereInputSchema).optional()
}).strict();

export const SongListRelationFilterSchema: z.ZodType<Prisma.SongListRelationFilter> = z.object({
  every: z.lazy(() => SongWhereInputSchema).optional(),
  some: z.lazy(() => SongWhereInputSchema).optional(),
  none: z.lazy(() => SongWhereInputSchema).optional()
}).strict();

export const SortOrderInputSchema: z.ZodType<Prisma.SortOrderInput> = z.object({
  sort: z.lazy(() => SortOrderSchema),
  nulls: z.lazy(() => NullsOrderSchema).optional()
}).strict();

export const MusicCacheOrderByRelationAggregateInputSchema: z.ZodType<Prisma.MusicCacheOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const SongOrderByRelationAggregateInputSchema: z.ZodType<Prisma.SongOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const MusicProviderCountOrderByAggregateInputSchema: z.ZodType<Prisma.MusicProviderCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  classId: z.lazy(() => SortOrderSchema).optional(),
  options: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const MusicProviderMaxOrderByAggregateInputSchema: z.ZodType<Prisma.MusicProviderMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  classId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const MusicProviderMinOrderByAggregateInputSchema: z.ZodType<Prisma.MusicProviderMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  classId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UuidWithAggregatesFilterSchema: z.ZodType<Prisma.UuidWithAggregatesFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedUuidWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedStringFilterSchema).optional(),
  _max: z.lazy(() => NestedStringFilterSchema).optional()
}).strict();

export const JsonNullableWithAggregatesFilterSchema: z.ZodType<Prisma.JsonNullableWithAggregatesFilter> = z.object({
  equals: InputJsonValueSchema.optional(),
  path: z.string().array().optional(),
  string_contains: z.string().optional(),
  string_starts_with: z.string().optional(),
  string_ends_with: z.string().optional(),
  array_contains: InputJsonValueSchema.optional().nullable(),
  array_starts_with: InputJsonValueSchema.optional().nullable(),
  array_ends_with: InputJsonValueSchema.optional().nullable(),
  lt: InputJsonValueSchema.optional(),
  lte: InputJsonValueSchema.optional(),
  gt: InputJsonValueSchema.optional(),
  gte: InputJsonValueSchema.optional(),
  not: InputJsonValueSchema.optional(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedJsonNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedJsonNullableFilterSchema).optional()
}).strict();

export const DateTimeWithAggregatesFilterSchema: z.ZodType<Prisma.DateTimeWithAggregatesFilter> = z.object({
  equals: z.coerce.date().optional(),
  in: z.coerce.date().array().optional(),
  notIn: z.coerce.date().array().optional(),
  lt: z.coerce.date().optional(),
  lte: z.coerce.date().optional(),
  gt: z.coerce.date().optional(),
  gte: z.coerce.date().optional(),
  not: z.union([ z.coerce.date(),z.lazy(() => NestedDateTimeWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedDateTimeFilterSchema).optional(),
  _max: z.lazy(() => NestedDateTimeFilterSchema).optional()
}).strict();

export const StringFilterSchema: z.ZodType<Prisma.StringFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringFilterSchema) ]).optional(),
}).strict();

export const MusicProviderScalarRelationFilterSchema: z.ZodType<Prisma.MusicProviderScalarRelationFilter> = z.object({
  is: z.lazy(() => MusicProviderWhereInputSchema).optional(),
  isNot: z.lazy(() => MusicProviderWhereInputSchema).optional()
}).strict();

export const MusicCacheProvider_tokenCompoundUniqueInputSchema: z.ZodType<Prisma.MusicCacheProvider_tokenCompoundUniqueInput> = z.object({
  providerId: z.string(),
  providerToken: z.string()
}).strict();

export const MusicCacheCountOrderByAggregateInputSchema: z.ZodType<Prisma.MusicCacheCountOrderByAggregateInput> = z.object({
  providerId: z.lazy(() => SortOrderSchema).optional(),
  providerToken: z.lazy(() => SortOrderSchema).optional(),
  path: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const MusicCacheMaxOrderByAggregateInputSchema: z.ZodType<Prisma.MusicCacheMaxOrderByAggregateInput> = z.object({
  providerId: z.lazy(() => SortOrderSchema).optional(),
  providerToken: z.lazy(() => SortOrderSchema).optional(),
  path: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const MusicCacheMinOrderByAggregateInputSchema: z.ZodType<Prisma.MusicCacheMinOrderByAggregateInput> = z.object({
  providerId: z.lazy(() => SortOrderSchema).optional(),
  providerToken: z.lazy(() => SortOrderSchema).optional(),
  path: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const StringWithAggregatesFilterSchema: z.ZodType<Prisma.StringWithAggregatesFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedStringFilterSchema).optional(),
  _max: z.lazy(() => NestedStringFilterSchema).optional()
}).strict();

export const IntFilterSchema: z.ZodType<Prisma.IntFilter> = z.object({
  equals: z.number().optional(),
  in: z.number().array().optional(),
  notIn: z.number().array().optional(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedIntFilterSchema) ]).optional(),
}).strict();

export const StringNullableFilterSchema: z.ZodType<Prisma.StringNullableFilter> = z.object({
  equals: z.string().optional().nullable(),
  in: z.string().array().optional().nullable(),
  notIn: z.string().array().optional().nullable(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const ArtistListRelationFilterSchema: z.ZodType<Prisma.ArtistListRelationFilter> = z.object({
  every: z.lazy(() => ArtistWhereInputSchema).optional(),
  some: z.lazy(() => ArtistWhereInputSchema).optional(),
  none: z.lazy(() => ArtistWhereInputSchema).optional()
}).strict();

export const PlaylistSongListRelationFilterSchema: z.ZodType<Prisma.PlaylistSongListRelationFilter> = z.object({
  every: z.lazy(() => PlaylistSongWhereInputSchema).optional(),
  some: z.lazy(() => PlaylistSongWhereInputSchema).optional(),
  none: z.lazy(() => PlaylistSongWhereInputSchema).optional()
}).strict();

export const AlbumSongNullableScalarRelationFilterSchema: z.ZodType<Prisma.AlbumSongNullableScalarRelationFilter> = z.object({
  is: z.lazy(() => AlbumSongWhereInputSchema).optional().nullable(),
  isNot: z.lazy(() => AlbumSongWhereInputSchema).optional().nullable()
}).strict();

export const ArtistOrderByRelationAggregateInputSchema: z.ZodType<Prisma.ArtistOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const PlaylistSongOrderByRelationAggregateInputSchema: z.ZodType<Prisma.PlaylistSongOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const SongProvider_tokenCompoundUniqueInputSchema: z.ZodType<Prisma.SongProvider_tokenCompoundUniqueInput> = z.object({
  providerId: z.string(),
  providerToken: z.string()
}).strict();

export const SongCountOrderByAggregateInputSchema: z.ZodType<Prisma.SongCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  providerId: z.lazy(() => SortOrderSchema).optional(),
  providerToken: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  length: z.lazy(() => SortOrderSchema).optional(),
  coverImagePath: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const SongAvgOrderByAggregateInputSchema: z.ZodType<Prisma.SongAvgOrderByAggregateInput> = z.object({
  length: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const SongMaxOrderByAggregateInputSchema: z.ZodType<Prisma.SongMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  providerId: z.lazy(() => SortOrderSchema).optional(),
  providerToken: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  length: z.lazy(() => SortOrderSchema).optional(),
  coverImagePath: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const SongMinOrderByAggregateInputSchema: z.ZodType<Prisma.SongMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  providerId: z.lazy(() => SortOrderSchema).optional(),
  providerToken: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  length: z.lazy(() => SortOrderSchema).optional(),
  coverImagePath: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const SongSumOrderByAggregateInputSchema: z.ZodType<Prisma.SongSumOrderByAggregateInput> = z.object({
  length: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const IntWithAggregatesFilterSchema: z.ZodType<Prisma.IntWithAggregatesFilter> = z.object({
  equals: z.number().optional(),
  in: z.number().array().optional(),
  notIn: z.number().array().optional(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedIntWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _avg: z.lazy(() => NestedFloatFilterSchema).optional(),
  _sum: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedIntFilterSchema).optional(),
  _max: z.lazy(() => NestedIntFilterSchema).optional()
}).strict();

export const StringNullableWithAggregatesFilterSchema: z.ZodType<Prisma.StringNullableWithAggregatesFilter> = z.object({
  equals: z.string().optional().nullable(),
  in: z.string().array().optional().nullable(),
  notIn: z.string().array().optional().nullable(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedStringNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedStringNullableFilterSchema).optional()
}).strict();

export const ArtistCountOrderByAggregateInputSchema: z.ZodType<Prisma.ArtistCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  avatarPath: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const ArtistMaxOrderByAggregateInputSchema: z.ZodType<Prisma.ArtistMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  avatarPath: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const ArtistMinOrderByAggregateInputSchema: z.ZodType<Prisma.ArtistMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  avatarPath: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AlbumSongListRelationFilterSchema: z.ZodType<Prisma.AlbumSongListRelationFilter> = z.object({
  every: z.lazy(() => AlbumSongWhereInputSchema).optional(),
  some: z.lazy(() => AlbumSongWhereInputSchema).optional(),
  none: z.lazy(() => AlbumSongWhereInputSchema).optional()
}).strict();

export const AlbumSongOrderByRelationAggregateInputSchema: z.ZodType<Prisma.AlbumSongOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AlbumCountOrderByAggregateInputSchema: z.ZodType<Prisma.AlbumCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  albumArtists: z.lazy(() => SortOrderSchema).optional(),
  coverImagePath: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AlbumMaxOrderByAggregateInputSchema: z.ZodType<Prisma.AlbumMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  albumArtists: z.lazy(() => SortOrderSchema).optional(),
  coverImagePath: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AlbumMinOrderByAggregateInputSchema: z.ZodType<Prisma.AlbumMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  albumArtists: z.lazy(() => SortOrderSchema).optional(),
  coverImagePath: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const SongScalarRelationFilterSchema: z.ZodType<Prisma.SongScalarRelationFilter> = z.object({
  is: z.lazy(() => SongWhereInputSchema).optional(),
  isNot: z.lazy(() => SongWhereInputSchema).optional()
}).strict();

export const AlbumScalarRelationFilterSchema: z.ZodType<Prisma.AlbumScalarRelationFilter> = z.object({
  is: z.lazy(() => AlbumWhereInputSchema).optional(),
  isNot: z.lazy(() => AlbumWhereInputSchema).optional()
}).strict();

export const AlbumSongAlbumIdPositionInAlbumCompoundUniqueInputSchema: z.ZodType<Prisma.AlbumSongAlbumIdPositionInAlbumCompoundUniqueInput> = z.object({
  albumId: z.string(),
  positionInAlbum: z.number()
}).strict();

export const AlbumSongCountOrderByAggregateInputSchema: z.ZodType<Prisma.AlbumSongCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  songId: z.lazy(() => SortOrderSchema).optional(),
  albumId: z.lazy(() => SortOrderSchema).optional(),
  positionInAlbum: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AlbumSongAvgOrderByAggregateInputSchema: z.ZodType<Prisma.AlbumSongAvgOrderByAggregateInput> = z.object({
  positionInAlbum: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AlbumSongMaxOrderByAggregateInputSchema: z.ZodType<Prisma.AlbumSongMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  songId: z.lazy(() => SortOrderSchema).optional(),
  albumId: z.lazy(() => SortOrderSchema).optional(),
  positionInAlbum: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AlbumSongMinOrderByAggregateInputSchema: z.ZodType<Prisma.AlbumSongMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  songId: z.lazy(() => SortOrderSchema).optional(),
  albumId: z.lazy(() => SortOrderSchema).optional(),
  positionInAlbum: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AlbumSongSumOrderByAggregateInputSchema: z.ZodType<Prisma.AlbumSongSumOrderByAggregateInput> = z.object({
  positionInAlbum: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const PlaylistScalarRelationFilterSchema: z.ZodType<Prisma.PlaylistScalarRelationFilter> = z.object({
  is: z.lazy(() => PlaylistWhereInputSchema).optional(),
  isNot: z.lazy(() => PlaylistWhereInputSchema).optional()
}).strict();

export const PlaylistSongPlaylistIdPositionInPlaylistCompoundUniqueInputSchema: z.ZodType<Prisma.PlaylistSongPlaylistIdPositionInPlaylistCompoundUniqueInput> = z.object({
  playlistId: z.string(),
  positionInPlaylist: z.number()
}).strict();

export const PlaylistSongCountOrderByAggregateInputSchema: z.ZodType<Prisma.PlaylistSongCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  songId: z.lazy(() => SortOrderSchema).optional(),
  playlistId: z.lazy(() => SortOrderSchema).optional(),
  positionInPlaylist: z.lazy(() => SortOrderSchema).optional(),
  addedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const PlaylistSongAvgOrderByAggregateInputSchema: z.ZodType<Prisma.PlaylistSongAvgOrderByAggregateInput> = z.object({
  positionInPlaylist: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const PlaylistSongMaxOrderByAggregateInputSchema: z.ZodType<Prisma.PlaylistSongMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  songId: z.lazy(() => SortOrderSchema).optional(),
  playlistId: z.lazy(() => SortOrderSchema).optional(),
  positionInPlaylist: z.lazy(() => SortOrderSchema).optional(),
  addedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const PlaylistSongMinOrderByAggregateInputSchema: z.ZodType<Prisma.PlaylistSongMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  songId: z.lazy(() => SortOrderSchema).optional(),
  playlistId: z.lazy(() => SortOrderSchema).optional(),
  positionInPlaylist: z.lazy(() => SortOrderSchema).optional(),
  addedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const PlaylistSongSumOrderByAggregateInputSchema: z.ZodType<Prisma.PlaylistSongSumOrderByAggregateInput> = z.object({
  positionInPlaylist: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UserScalarRelationFilterSchema: z.ZodType<Prisma.UserScalarRelationFilter> = z.object({
  is: z.lazy(() => UserWhereInputSchema).optional(),
  isNot: z.lazy(() => UserWhereInputSchema).optional()
}).strict();

export const PlaylistCountOrderByAggregateInputSchema: z.ZodType<Prisma.PlaylistCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  description: z.lazy(() => SortOrderSchema).optional(),
  ownerId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const PlaylistMaxOrderByAggregateInputSchema: z.ZodType<Prisma.PlaylistMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  description: z.lazy(() => SortOrderSchema).optional(),
  ownerId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const PlaylistMinOrderByAggregateInputSchema: z.ZodType<Prisma.PlaylistMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  description: z.lazy(() => SortOrderSchema).optional(),
  ownerId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const EnumRoleFilterSchema: z.ZodType<Prisma.EnumRoleFilter> = z.object({
  equals: z.lazy(() => RoleSchema).optional(),
  in: z.lazy(() => RoleSchema).array().optional(),
  notIn: z.lazy(() => RoleSchema).array().optional(),
  not: z.union([ z.lazy(() => RoleSchema),z.lazy(() => NestedEnumRoleFilterSchema) ]).optional(),
}).strict();

export const AccessTokenListRelationFilterSchema: z.ZodType<Prisma.AccessTokenListRelationFilter> = z.object({
  every: z.lazy(() => AccessTokenWhereInputSchema).optional(),
  some: z.lazy(() => AccessTokenWhereInputSchema).optional(),
  none: z.lazy(() => AccessTokenWhereInputSchema).optional()
}).strict();

export const PlaylistListRelationFilterSchema: z.ZodType<Prisma.PlaylistListRelationFilter> = z.object({
  every: z.lazy(() => PlaylistWhereInputSchema).optional(),
  some: z.lazy(() => PlaylistWhereInputSchema).optional(),
  none: z.lazy(() => PlaylistWhereInputSchema).optional()
}).strict();

export const AccessTokenOrderByRelationAggregateInputSchema: z.ZodType<Prisma.AccessTokenOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const PlaylistOrderByRelationAggregateInputSchema: z.ZodType<Prisma.PlaylistOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UserCountOrderByAggregateInputSchema: z.ZodType<Prisma.UserCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  userName: z.lazy(() => SortOrderSchema).optional(),
  displayName: z.lazy(() => SortOrderSchema).optional(),
  passwordHash: z.lazy(() => SortOrderSchema).optional(),
  role: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UserMaxOrderByAggregateInputSchema: z.ZodType<Prisma.UserMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  userName: z.lazy(() => SortOrderSchema).optional(),
  displayName: z.lazy(() => SortOrderSchema).optional(),
  passwordHash: z.lazy(() => SortOrderSchema).optional(),
  role: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UserMinOrderByAggregateInputSchema: z.ZodType<Prisma.UserMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  userName: z.lazy(() => SortOrderSchema).optional(),
  displayName: z.lazy(() => SortOrderSchema).optional(),
  passwordHash: z.lazy(() => SortOrderSchema).optional(),
  role: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional(),
  updatedAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const EnumRoleWithAggregatesFilterSchema: z.ZodType<Prisma.EnumRoleWithAggregatesFilter> = z.object({
  equals: z.lazy(() => RoleSchema).optional(),
  in: z.lazy(() => RoleSchema).array().optional(),
  notIn: z.lazy(() => RoleSchema).array().optional(),
  not: z.union([ z.lazy(() => RoleSchema),z.lazy(() => NestedEnumRoleWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumRoleFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumRoleFilterSchema).optional()
}).strict();

export const AccessTokenCountOrderByAggregateInputSchema: z.ZodType<Prisma.AccessTokenCountOrderByAggregateInput> = z.object({
  token: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AccessTokenMaxOrderByAggregateInputSchema: z.ZodType<Prisma.AccessTokenMaxOrderByAggregateInput> = z.object({
  token: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AccessTokenMinOrderByAggregateInputSchema: z.ZodType<Prisma.AccessTokenMinOrderByAggregateInput> = z.object({
  token: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  createdAt: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const MusicCacheCreateNestedManyWithoutProviderInputSchema: z.ZodType<Prisma.MusicCacheCreateNestedManyWithoutProviderInput> = z.object({
  create: z.union([ z.lazy(() => MusicCacheCreateWithoutProviderInputSchema),z.lazy(() => MusicCacheCreateWithoutProviderInputSchema).array(),z.lazy(() => MusicCacheUncheckedCreateWithoutProviderInputSchema),z.lazy(() => MusicCacheUncheckedCreateWithoutProviderInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => MusicCacheCreateOrConnectWithoutProviderInputSchema),z.lazy(() => MusicCacheCreateOrConnectWithoutProviderInputSchema).array() ]).optional(),
  createMany: z.lazy(() => MusicCacheCreateManyProviderInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => MusicCacheWhereUniqueInputSchema),z.lazy(() => MusicCacheWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const SongCreateNestedManyWithoutProviderInputSchema: z.ZodType<Prisma.SongCreateNestedManyWithoutProviderInput> = z.object({
  create: z.union([ z.lazy(() => SongCreateWithoutProviderInputSchema),z.lazy(() => SongCreateWithoutProviderInputSchema).array(),z.lazy(() => SongUncheckedCreateWithoutProviderInputSchema),z.lazy(() => SongUncheckedCreateWithoutProviderInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => SongCreateOrConnectWithoutProviderInputSchema),z.lazy(() => SongCreateOrConnectWithoutProviderInputSchema).array() ]).optional(),
  createMany: z.lazy(() => SongCreateManyProviderInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const MusicCacheUncheckedCreateNestedManyWithoutProviderInputSchema: z.ZodType<Prisma.MusicCacheUncheckedCreateNestedManyWithoutProviderInput> = z.object({
  create: z.union([ z.lazy(() => MusicCacheCreateWithoutProviderInputSchema),z.lazy(() => MusicCacheCreateWithoutProviderInputSchema).array(),z.lazy(() => MusicCacheUncheckedCreateWithoutProviderInputSchema),z.lazy(() => MusicCacheUncheckedCreateWithoutProviderInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => MusicCacheCreateOrConnectWithoutProviderInputSchema),z.lazy(() => MusicCacheCreateOrConnectWithoutProviderInputSchema).array() ]).optional(),
  createMany: z.lazy(() => MusicCacheCreateManyProviderInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => MusicCacheWhereUniqueInputSchema),z.lazy(() => MusicCacheWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const SongUncheckedCreateNestedManyWithoutProviderInputSchema: z.ZodType<Prisma.SongUncheckedCreateNestedManyWithoutProviderInput> = z.object({
  create: z.union([ z.lazy(() => SongCreateWithoutProviderInputSchema),z.lazy(() => SongCreateWithoutProviderInputSchema).array(),z.lazy(() => SongUncheckedCreateWithoutProviderInputSchema),z.lazy(() => SongUncheckedCreateWithoutProviderInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => SongCreateOrConnectWithoutProviderInputSchema),z.lazy(() => SongCreateOrConnectWithoutProviderInputSchema).array() ]).optional(),
  createMany: z.lazy(() => SongCreateManyProviderInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const StringFieldUpdateOperationsInputSchema: z.ZodType<Prisma.StringFieldUpdateOperationsInput> = z.object({
  set: z.string().optional()
}).strict();

export const DateTimeFieldUpdateOperationsInputSchema: z.ZodType<Prisma.DateTimeFieldUpdateOperationsInput> = z.object({
  set: z.coerce.date().optional()
}).strict();

export const MusicCacheUpdateManyWithoutProviderNestedInputSchema: z.ZodType<Prisma.MusicCacheUpdateManyWithoutProviderNestedInput> = z.object({
  create: z.union([ z.lazy(() => MusicCacheCreateWithoutProviderInputSchema),z.lazy(() => MusicCacheCreateWithoutProviderInputSchema).array(),z.lazy(() => MusicCacheUncheckedCreateWithoutProviderInputSchema),z.lazy(() => MusicCacheUncheckedCreateWithoutProviderInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => MusicCacheCreateOrConnectWithoutProviderInputSchema),z.lazy(() => MusicCacheCreateOrConnectWithoutProviderInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => MusicCacheUpsertWithWhereUniqueWithoutProviderInputSchema),z.lazy(() => MusicCacheUpsertWithWhereUniqueWithoutProviderInputSchema).array() ]).optional(),
  createMany: z.lazy(() => MusicCacheCreateManyProviderInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => MusicCacheWhereUniqueInputSchema),z.lazy(() => MusicCacheWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => MusicCacheWhereUniqueInputSchema),z.lazy(() => MusicCacheWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => MusicCacheWhereUniqueInputSchema),z.lazy(() => MusicCacheWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => MusicCacheWhereUniqueInputSchema),z.lazy(() => MusicCacheWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => MusicCacheUpdateWithWhereUniqueWithoutProviderInputSchema),z.lazy(() => MusicCacheUpdateWithWhereUniqueWithoutProviderInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => MusicCacheUpdateManyWithWhereWithoutProviderInputSchema),z.lazy(() => MusicCacheUpdateManyWithWhereWithoutProviderInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => MusicCacheScalarWhereInputSchema),z.lazy(() => MusicCacheScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const SongUpdateManyWithoutProviderNestedInputSchema: z.ZodType<Prisma.SongUpdateManyWithoutProviderNestedInput> = z.object({
  create: z.union([ z.lazy(() => SongCreateWithoutProviderInputSchema),z.lazy(() => SongCreateWithoutProviderInputSchema).array(),z.lazy(() => SongUncheckedCreateWithoutProviderInputSchema),z.lazy(() => SongUncheckedCreateWithoutProviderInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => SongCreateOrConnectWithoutProviderInputSchema),z.lazy(() => SongCreateOrConnectWithoutProviderInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => SongUpsertWithWhereUniqueWithoutProviderInputSchema),z.lazy(() => SongUpsertWithWhereUniqueWithoutProviderInputSchema).array() ]).optional(),
  createMany: z.lazy(() => SongCreateManyProviderInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => SongUpdateWithWhereUniqueWithoutProviderInputSchema),z.lazy(() => SongUpdateWithWhereUniqueWithoutProviderInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => SongUpdateManyWithWhereWithoutProviderInputSchema),z.lazy(() => SongUpdateManyWithWhereWithoutProviderInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => SongScalarWhereInputSchema),z.lazy(() => SongScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const MusicCacheUncheckedUpdateManyWithoutProviderNestedInputSchema: z.ZodType<Prisma.MusicCacheUncheckedUpdateManyWithoutProviderNestedInput> = z.object({
  create: z.union([ z.lazy(() => MusicCacheCreateWithoutProviderInputSchema),z.lazy(() => MusicCacheCreateWithoutProviderInputSchema).array(),z.lazy(() => MusicCacheUncheckedCreateWithoutProviderInputSchema),z.lazy(() => MusicCacheUncheckedCreateWithoutProviderInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => MusicCacheCreateOrConnectWithoutProviderInputSchema),z.lazy(() => MusicCacheCreateOrConnectWithoutProviderInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => MusicCacheUpsertWithWhereUniqueWithoutProviderInputSchema),z.lazy(() => MusicCacheUpsertWithWhereUniqueWithoutProviderInputSchema).array() ]).optional(),
  createMany: z.lazy(() => MusicCacheCreateManyProviderInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => MusicCacheWhereUniqueInputSchema),z.lazy(() => MusicCacheWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => MusicCacheWhereUniqueInputSchema),z.lazy(() => MusicCacheWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => MusicCacheWhereUniqueInputSchema),z.lazy(() => MusicCacheWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => MusicCacheWhereUniqueInputSchema),z.lazy(() => MusicCacheWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => MusicCacheUpdateWithWhereUniqueWithoutProviderInputSchema),z.lazy(() => MusicCacheUpdateWithWhereUniqueWithoutProviderInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => MusicCacheUpdateManyWithWhereWithoutProviderInputSchema),z.lazy(() => MusicCacheUpdateManyWithWhereWithoutProviderInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => MusicCacheScalarWhereInputSchema),z.lazy(() => MusicCacheScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const SongUncheckedUpdateManyWithoutProviderNestedInputSchema: z.ZodType<Prisma.SongUncheckedUpdateManyWithoutProviderNestedInput> = z.object({
  create: z.union([ z.lazy(() => SongCreateWithoutProviderInputSchema),z.lazy(() => SongCreateWithoutProviderInputSchema).array(),z.lazy(() => SongUncheckedCreateWithoutProviderInputSchema),z.lazy(() => SongUncheckedCreateWithoutProviderInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => SongCreateOrConnectWithoutProviderInputSchema),z.lazy(() => SongCreateOrConnectWithoutProviderInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => SongUpsertWithWhereUniqueWithoutProviderInputSchema),z.lazy(() => SongUpsertWithWhereUniqueWithoutProviderInputSchema).array() ]).optional(),
  createMany: z.lazy(() => SongCreateManyProviderInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => SongUpdateWithWhereUniqueWithoutProviderInputSchema),z.lazy(() => SongUpdateWithWhereUniqueWithoutProviderInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => SongUpdateManyWithWhereWithoutProviderInputSchema),z.lazy(() => SongUpdateManyWithWhereWithoutProviderInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => SongScalarWhereInputSchema),z.lazy(() => SongScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const MusicProviderCreateNestedOneWithoutCachesInputSchema: z.ZodType<Prisma.MusicProviderCreateNestedOneWithoutCachesInput> = z.object({
  create: z.union([ z.lazy(() => MusicProviderCreateWithoutCachesInputSchema),z.lazy(() => MusicProviderUncheckedCreateWithoutCachesInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => MusicProviderCreateOrConnectWithoutCachesInputSchema).optional(),
  connect: z.lazy(() => MusicProviderWhereUniqueInputSchema).optional()
}).strict();

export const MusicProviderUpdateOneRequiredWithoutCachesNestedInputSchema: z.ZodType<Prisma.MusicProviderUpdateOneRequiredWithoutCachesNestedInput> = z.object({
  create: z.union([ z.lazy(() => MusicProviderCreateWithoutCachesInputSchema),z.lazy(() => MusicProviderUncheckedCreateWithoutCachesInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => MusicProviderCreateOrConnectWithoutCachesInputSchema).optional(),
  upsert: z.lazy(() => MusicProviderUpsertWithoutCachesInputSchema).optional(),
  connect: z.lazy(() => MusicProviderWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => MusicProviderUpdateToOneWithWhereWithoutCachesInputSchema),z.lazy(() => MusicProviderUpdateWithoutCachesInputSchema),z.lazy(() => MusicProviderUncheckedUpdateWithoutCachesInputSchema) ]).optional(),
}).strict();

export const MusicProviderCreateNestedOneWithoutSongsInputSchema: z.ZodType<Prisma.MusicProviderCreateNestedOneWithoutSongsInput> = z.object({
  create: z.union([ z.lazy(() => MusicProviderCreateWithoutSongsInputSchema),z.lazy(() => MusicProviderUncheckedCreateWithoutSongsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => MusicProviderCreateOrConnectWithoutSongsInputSchema).optional(),
  connect: z.lazy(() => MusicProviderWhereUniqueInputSchema).optional()
}).strict();

export const ArtistCreateNestedManyWithoutSongsInputSchema: z.ZodType<Prisma.ArtistCreateNestedManyWithoutSongsInput> = z.object({
  create: z.union([ z.lazy(() => ArtistCreateWithoutSongsInputSchema),z.lazy(() => ArtistCreateWithoutSongsInputSchema).array(),z.lazy(() => ArtistUncheckedCreateWithoutSongsInputSchema),z.lazy(() => ArtistUncheckedCreateWithoutSongsInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ArtistCreateOrConnectWithoutSongsInputSchema),z.lazy(() => ArtistCreateOrConnectWithoutSongsInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ArtistWhereUniqueInputSchema),z.lazy(() => ArtistWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const PlaylistSongCreateNestedManyWithoutSongInputSchema: z.ZodType<Prisma.PlaylistSongCreateNestedManyWithoutSongInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistSongCreateWithoutSongInputSchema),z.lazy(() => PlaylistSongCreateWithoutSongInputSchema).array(),z.lazy(() => PlaylistSongUncheckedCreateWithoutSongInputSchema),z.lazy(() => PlaylistSongUncheckedCreateWithoutSongInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PlaylistSongCreateOrConnectWithoutSongInputSchema),z.lazy(() => PlaylistSongCreateOrConnectWithoutSongInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PlaylistSongCreateManySongInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const AlbumSongCreateNestedOneWithoutSongInputSchema: z.ZodType<Prisma.AlbumSongCreateNestedOneWithoutSongInput> = z.object({
  create: z.union([ z.lazy(() => AlbumSongCreateWithoutSongInputSchema),z.lazy(() => AlbumSongUncheckedCreateWithoutSongInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => AlbumSongCreateOrConnectWithoutSongInputSchema).optional(),
  connect: z.lazy(() => AlbumSongWhereUniqueInputSchema).optional()
}).strict();

export const ArtistUncheckedCreateNestedManyWithoutSongsInputSchema: z.ZodType<Prisma.ArtistUncheckedCreateNestedManyWithoutSongsInput> = z.object({
  create: z.union([ z.lazy(() => ArtistCreateWithoutSongsInputSchema),z.lazy(() => ArtistCreateWithoutSongsInputSchema).array(),z.lazy(() => ArtistUncheckedCreateWithoutSongsInputSchema),z.lazy(() => ArtistUncheckedCreateWithoutSongsInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ArtistCreateOrConnectWithoutSongsInputSchema),z.lazy(() => ArtistCreateOrConnectWithoutSongsInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ArtistWhereUniqueInputSchema),z.lazy(() => ArtistWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const PlaylistSongUncheckedCreateNestedManyWithoutSongInputSchema: z.ZodType<Prisma.PlaylistSongUncheckedCreateNestedManyWithoutSongInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistSongCreateWithoutSongInputSchema),z.lazy(() => PlaylistSongCreateWithoutSongInputSchema).array(),z.lazy(() => PlaylistSongUncheckedCreateWithoutSongInputSchema),z.lazy(() => PlaylistSongUncheckedCreateWithoutSongInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PlaylistSongCreateOrConnectWithoutSongInputSchema),z.lazy(() => PlaylistSongCreateOrConnectWithoutSongInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PlaylistSongCreateManySongInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const AlbumSongUncheckedCreateNestedOneWithoutSongInputSchema: z.ZodType<Prisma.AlbumSongUncheckedCreateNestedOneWithoutSongInput> = z.object({
  create: z.union([ z.lazy(() => AlbumSongCreateWithoutSongInputSchema),z.lazy(() => AlbumSongUncheckedCreateWithoutSongInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => AlbumSongCreateOrConnectWithoutSongInputSchema).optional(),
  connect: z.lazy(() => AlbumSongWhereUniqueInputSchema).optional()
}).strict();

export const IntFieldUpdateOperationsInputSchema: z.ZodType<Prisma.IntFieldUpdateOperationsInput> = z.object({
  set: z.number().optional(),
  increment: z.number().optional(),
  decrement: z.number().optional(),
  multiply: z.number().optional(),
  divide: z.number().optional()
}).strict();

export const NullableStringFieldUpdateOperationsInputSchema: z.ZodType<Prisma.NullableStringFieldUpdateOperationsInput> = z.object({
  set: z.string().optional().nullable()
}).strict();

export const MusicProviderUpdateOneRequiredWithoutSongsNestedInputSchema: z.ZodType<Prisma.MusicProviderUpdateOneRequiredWithoutSongsNestedInput> = z.object({
  create: z.union([ z.lazy(() => MusicProviderCreateWithoutSongsInputSchema),z.lazy(() => MusicProviderUncheckedCreateWithoutSongsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => MusicProviderCreateOrConnectWithoutSongsInputSchema).optional(),
  upsert: z.lazy(() => MusicProviderUpsertWithoutSongsInputSchema).optional(),
  connect: z.lazy(() => MusicProviderWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => MusicProviderUpdateToOneWithWhereWithoutSongsInputSchema),z.lazy(() => MusicProviderUpdateWithoutSongsInputSchema),z.lazy(() => MusicProviderUncheckedUpdateWithoutSongsInputSchema) ]).optional(),
}).strict();

export const ArtistUpdateManyWithoutSongsNestedInputSchema: z.ZodType<Prisma.ArtistUpdateManyWithoutSongsNestedInput> = z.object({
  create: z.union([ z.lazy(() => ArtistCreateWithoutSongsInputSchema),z.lazy(() => ArtistCreateWithoutSongsInputSchema).array(),z.lazy(() => ArtistUncheckedCreateWithoutSongsInputSchema),z.lazy(() => ArtistUncheckedCreateWithoutSongsInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ArtistCreateOrConnectWithoutSongsInputSchema),z.lazy(() => ArtistCreateOrConnectWithoutSongsInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => ArtistUpsertWithWhereUniqueWithoutSongsInputSchema),z.lazy(() => ArtistUpsertWithWhereUniqueWithoutSongsInputSchema).array() ]).optional(),
  set: z.union([ z.lazy(() => ArtistWhereUniqueInputSchema),z.lazy(() => ArtistWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => ArtistWhereUniqueInputSchema),z.lazy(() => ArtistWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => ArtistWhereUniqueInputSchema),z.lazy(() => ArtistWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ArtistWhereUniqueInputSchema),z.lazy(() => ArtistWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => ArtistUpdateWithWhereUniqueWithoutSongsInputSchema),z.lazy(() => ArtistUpdateWithWhereUniqueWithoutSongsInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => ArtistUpdateManyWithWhereWithoutSongsInputSchema),z.lazy(() => ArtistUpdateManyWithWhereWithoutSongsInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => ArtistScalarWhereInputSchema),z.lazy(() => ArtistScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const PlaylistSongUpdateManyWithoutSongNestedInputSchema: z.ZodType<Prisma.PlaylistSongUpdateManyWithoutSongNestedInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistSongCreateWithoutSongInputSchema),z.lazy(() => PlaylistSongCreateWithoutSongInputSchema).array(),z.lazy(() => PlaylistSongUncheckedCreateWithoutSongInputSchema),z.lazy(() => PlaylistSongUncheckedCreateWithoutSongInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PlaylistSongCreateOrConnectWithoutSongInputSchema),z.lazy(() => PlaylistSongCreateOrConnectWithoutSongInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => PlaylistSongUpsertWithWhereUniqueWithoutSongInputSchema),z.lazy(() => PlaylistSongUpsertWithWhereUniqueWithoutSongInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PlaylistSongCreateManySongInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => PlaylistSongUpdateWithWhereUniqueWithoutSongInputSchema),z.lazy(() => PlaylistSongUpdateWithWhereUniqueWithoutSongInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => PlaylistSongUpdateManyWithWhereWithoutSongInputSchema),z.lazy(() => PlaylistSongUpdateManyWithWhereWithoutSongInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => PlaylistSongScalarWhereInputSchema),z.lazy(() => PlaylistSongScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const AlbumSongUpdateOneWithoutSongNestedInputSchema: z.ZodType<Prisma.AlbumSongUpdateOneWithoutSongNestedInput> = z.object({
  create: z.union([ z.lazy(() => AlbumSongCreateWithoutSongInputSchema),z.lazy(() => AlbumSongUncheckedCreateWithoutSongInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => AlbumSongCreateOrConnectWithoutSongInputSchema).optional(),
  upsert: z.lazy(() => AlbumSongUpsertWithoutSongInputSchema).optional(),
  disconnect: z.union([ z.boolean(),z.lazy(() => AlbumSongWhereInputSchema) ]).optional(),
  delete: z.union([ z.boolean(),z.lazy(() => AlbumSongWhereInputSchema) ]).optional(),
  connect: z.lazy(() => AlbumSongWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => AlbumSongUpdateToOneWithWhereWithoutSongInputSchema),z.lazy(() => AlbumSongUpdateWithoutSongInputSchema),z.lazy(() => AlbumSongUncheckedUpdateWithoutSongInputSchema) ]).optional(),
}).strict();

export const ArtistUncheckedUpdateManyWithoutSongsNestedInputSchema: z.ZodType<Prisma.ArtistUncheckedUpdateManyWithoutSongsNestedInput> = z.object({
  create: z.union([ z.lazy(() => ArtistCreateWithoutSongsInputSchema),z.lazy(() => ArtistCreateWithoutSongsInputSchema).array(),z.lazy(() => ArtistUncheckedCreateWithoutSongsInputSchema),z.lazy(() => ArtistUncheckedCreateWithoutSongsInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ArtistCreateOrConnectWithoutSongsInputSchema),z.lazy(() => ArtistCreateOrConnectWithoutSongsInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => ArtistUpsertWithWhereUniqueWithoutSongsInputSchema),z.lazy(() => ArtistUpsertWithWhereUniqueWithoutSongsInputSchema).array() ]).optional(),
  set: z.union([ z.lazy(() => ArtistWhereUniqueInputSchema),z.lazy(() => ArtistWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => ArtistWhereUniqueInputSchema),z.lazy(() => ArtistWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => ArtistWhereUniqueInputSchema),z.lazy(() => ArtistWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ArtistWhereUniqueInputSchema),z.lazy(() => ArtistWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => ArtistUpdateWithWhereUniqueWithoutSongsInputSchema),z.lazy(() => ArtistUpdateWithWhereUniqueWithoutSongsInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => ArtistUpdateManyWithWhereWithoutSongsInputSchema),z.lazy(() => ArtistUpdateManyWithWhereWithoutSongsInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => ArtistScalarWhereInputSchema),z.lazy(() => ArtistScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const PlaylistSongUncheckedUpdateManyWithoutSongNestedInputSchema: z.ZodType<Prisma.PlaylistSongUncheckedUpdateManyWithoutSongNestedInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistSongCreateWithoutSongInputSchema),z.lazy(() => PlaylistSongCreateWithoutSongInputSchema).array(),z.lazy(() => PlaylistSongUncheckedCreateWithoutSongInputSchema),z.lazy(() => PlaylistSongUncheckedCreateWithoutSongInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PlaylistSongCreateOrConnectWithoutSongInputSchema),z.lazy(() => PlaylistSongCreateOrConnectWithoutSongInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => PlaylistSongUpsertWithWhereUniqueWithoutSongInputSchema),z.lazy(() => PlaylistSongUpsertWithWhereUniqueWithoutSongInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PlaylistSongCreateManySongInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => PlaylistSongUpdateWithWhereUniqueWithoutSongInputSchema),z.lazy(() => PlaylistSongUpdateWithWhereUniqueWithoutSongInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => PlaylistSongUpdateManyWithWhereWithoutSongInputSchema),z.lazy(() => PlaylistSongUpdateManyWithWhereWithoutSongInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => PlaylistSongScalarWhereInputSchema),z.lazy(() => PlaylistSongScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const AlbumSongUncheckedUpdateOneWithoutSongNestedInputSchema: z.ZodType<Prisma.AlbumSongUncheckedUpdateOneWithoutSongNestedInput> = z.object({
  create: z.union([ z.lazy(() => AlbumSongCreateWithoutSongInputSchema),z.lazy(() => AlbumSongUncheckedCreateWithoutSongInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => AlbumSongCreateOrConnectWithoutSongInputSchema).optional(),
  upsert: z.lazy(() => AlbumSongUpsertWithoutSongInputSchema).optional(),
  disconnect: z.union([ z.boolean(),z.lazy(() => AlbumSongWhereInputSchema) ]).optional(),
  delete: z.union([ z.boolean(),z.lazy(() => AlbumSongWhereInputSchema) ]).optional(),
  connect: z.lazy(() => AlbumSongWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => AlbumSongUpdateToOneWithWhereWithoutSongInputSchema),z.lazy(() => AlbumSongUpdateWithoutSongInputSchema),z.lazy(() => AlbumSongUncheckedUpdateWithoutSongInputSchema) ]).optional(),
}).strict();

export const SongCreateNestedManyWithoutArtistsInputSchema: z.ZodType<Prisma.SongCreateNestedManyWithoutArtistsInput> = z.object({
  create: z.union([ z.lazy(() => SongCreateWithoutArtistsInputSchema),z.lazy(() => SongCreateWithoutArtistsInputSchema).array(),z.lazy(() => SongUncheckedCreateWithoutArtistsInputSchema),z.lazy(() => SongUncheckedCreateWithoutArtistsInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => SongCreateOrConnectWithoutArtistsInputSchema),z.lazy(() => SongCreateOrConnectWithoutArtistsInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const SongUncheckedCreateNestedManyWithoutArtistsInputSchema: z.ZodType<Prisma.SongUncheckedCreateNestedManyWithoutArtistsInput> = z.object({
  create: z.union([ z.lazy(() => SongCreateWithoutArtistsInputSchema),z.lazy(() => SongCreateWithoutArtistsInputSchema).array(),z.lazy(() => SongUncheckedCreateWithoutArtistsInputSchema),z.lazy(() => SongUncheckedCreateWithoutArtistsInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => SongCreateOrConnectWithoutArtistsInputSchema),z.lazy(() => SongCreateOrConnectWithoutArtistsInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const SongUpdateManyWithoutArtistsNestedInputSchema: z.ZodType<Prisma.SongUpdateManyWithoutArtistsNestedInput> = z.object({
  create: z.union([ z.lazy(() => SongCreateWithoutArtistsInputSchema),z.lazy(() => SongCreateWithoutArtistsInputSchema).array(),z.lazy(() => SongUncheckedCreateWithoutArtistsInputSchema),z.lazy(() => SongUncheckedCreateWithoutArtistsInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => SongCreateOrConnectWithoutArtistsInputSchema),z.lazy(() => SongCreateOrConnectWithoutArtistsInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => SongUpsertWithWhereUniqueWithoutArtistsInputSchema),z.lazy(() => SongUpsertWithWhereUniqueWithoutArtistsInputSchema).array() ]).optional(),
  set: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => SongUpdateWithWhereUniqueWithoutArtistsInputSchema),z.lazy(() => SongUpdateWithWhereUniqueWithoutArtistsInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => SongUpdateManyWithWhereWithoutArtistsInputSchema),z.lazy(() => SongUpdateManyWithWhereWithoutArtistsInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => SongScalarWhereInputSchema),z.lazy(() => SongScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const SongUncheckedUpdateManyWithoutArtistsNestedInputSchema: z.ZodType<Prisma.SongUncheckedUpdateManyWithoutArtistsNestedInput> = z.object({
  create: z.union([ z.lazy(() => SongCreateWithoutArtistsInputSchema),z.lazy(() => SongCreateWithoutArtistsInputSchema).array(),z.lazy(() => SongUncheckedCreateWithoutArtistsInputSchema),z.lazy(() => SongUncheckedCreateWithoutArtistsInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => SongCreateOrConnectWithoutArtistsInputSchema),z.lazy(() => SongCreateOrConnectWithoutArtistsInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => SongUpsertWithWhereUniqueWithoutArtistsInputSchema),z.lazy(() => SongUpsertWithWhereUniqueWithoutArtistsInputSchema).array() ]).optional(),
  set: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => SongWhereUniqueInputSchema),z.lazy(() => SongWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => SongUpdateWithWhereUniqueWithoutArtistsInputSchema),z.lazy(() => SongUpdateWithWhereUniqueWithoutArtistsInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => SongUpdateManyWithWhereWithoutArtistsInputSchema),z.lazy(() => SongUpdateManyWithWhereWithoutArtistsInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => SongScalarWhereInputSchema),z.lazy(() => SongScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const AlbumSongCreateNestedManyWithoutAlbumInputSchema: z.ZodType<Prisma.AlbumSongCreateNestedManyWithoutAlbumInput> = z.object({
  create: z.union([ z.lazy(() => AlbumSongCreateWithoutAlbumInputSchema),z.lazy(() => AlbumSongCreateWithoutAlbumInputSchema).array(),z.lazy(() => AlbumSongUncheckedCreateWithoutAlbumInputSchema),z.lazy(() => AlbumSongUncheckedCreateWithoutAlbumInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AlbumSongCreateOrConnectWithoutAlbumInputSchema),z.lazy(() => AlbumSongCreateOrConnectWithoutAlbumInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AlbumSongCreateManyAlbumInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => AlbumSongWhereUniqueInputSchema),z.lazy(() => AlbumSongWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const AlbumSongUncheckedCreateNestedManyWithoutAlbumInputSchema: z.ZodType<Prisma.AlbumSongUncheckedCreateNestedManyWithoutAlbumInput> = z.object({
  create: z.union([ z.lazy(() => AlbumSongCreateWithoutAlbumInputSchema),z.lazy(() => AlbumSongCreateWithoutAlbumInputSchema).array(),z.lazy(() => AlbumSongUncheckedCreateWithoutAlbumInputSchema),z.lazy(() => AlbumSongUncheckedCreateWithoutAlbumInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AlbumSongCreateOrConnectWithoutAlbumInputSchema),z.lazy(() => AlbumSongCreateOrConnectWithoutAlbumInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AlbumSongCreateManyAlbumInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => AlbumSongWhereUniqueInputSchema),z.lazy(() => AlbumSongWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const AlbumSongUpdateManyWithoutAlbumNestedInputSchema: z.ZodType<Prisma.AlbumSongUpdateManyWithoutAlbumNestedInput> = z.object({
  create: z.union([ z.lazy(() => AlbumSongCreateWithoutAlbumInputSchema),z.lazy(() => AlbumSongCreateWithoutAlbumInputSchema).array(),z.lazy(() => AlbumSongUncheckedCreateWithoutAlbumInputSchema),z.lazy(() => AlbumSongUncheckedCreateWithoutAlbumInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AlbumSongCreateOrConnectWithoutAlbumInputSchema),z.lazy(() => AlbumSongCreateOrConnectWithoutAlbumInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => AlbumSongUpsertWithWhereUniqueWithoutAlbumInputSchema),z.lazy(() => AlbumSongUpsertWithWhereUniqueWithoutAlbumInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AlbumSongCreateManyAlbumInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => AlbumSongWhereUniqueInputSchema),z.lazy(() => AlbumSongWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => AlbumSongWhereUniqueInputSchema),z.lazy(() => AlbumSongWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => AlbumSongWhereUniqueInputSchema),z.lazy(() => AlbumSongWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => AlbumSongWhereUniqueInputSchema),z.lazy(() => AlbumSongWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => AlbumSongUpdateWithWhereUniqueWithoutAlbumInputSchema),z.lazy(() => AlbumSongUpdateWithWhereUniqueWithoutAlbumInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => AlbumSongUpdateManyWithWhereWithoutAlbumInputSchema),z.lazy(() => AlbumSongUpdateManyWithWhereWithoutAlbumInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => AlbumSongScalarWhereInputSchema),z.lazy(() => AlbumSongScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const AlbumSongUncheckedUpdateManyWithoutAlbumNestedInputSchema: z.ZodType<Prisma.AlbumSongUncheckedUpdateManyWithoutAlbumNestedInput> = z.object({
  create: z.union([ z.lazy(() => AlbumSongCreateWithoutAlbumInputSchema),z.lazy(() => AlbumSongCreateWithoutAlbumInputSchema).array(),z.lazy(() => AlbumSongUncheckedCreateWithoutAlbumInputSchema),z.lazy(() => AlbumSongUncheckedCreateWithoutAlbumInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AlbumSongCreateOrConnectWithoutAlbumInputSchema),z.lazy(() => AlbumSongCreateOrConnectWithoutAlbumInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => AlbumSongUpsertWithWhereUniqueWithoutAlbumInputSchema),z.lazy(() => AlbumSongUpsertWithWhereUniqueWithoutAlbumInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AlbumSongCreateManyAlbumInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => AlbumSongWhereUniqueInputSchema),z.lazy(() => AlbumSongWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => AlbumSongWhereUniqueInputSchema),z.lazy(() => AlbumSongWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => AlbumSongWhereUniqueInputSchema),z.lazy(() => AlbumSongWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => AlbumSongWhereUniqueInputSchema),z.lazy(() => AlbumSongWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => AlbumSongUpdateWithWhereUniqueWithoutAlbumInputSchema),z.lazy(() => AlbumSongUpdateWithWhereUniqueWithoutAlbumInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => AlbumSongUpdateManyWithWhereWithoutAlbumInputSchema),z.lazy(() => AlbumSongUpdateManyWithWhereWithoutAlbumInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => AlbumSongScalarWhereInputSchema),z.lazy(() => AlbumSongScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const SongCreateNestedOneWithoutAsAlbumSongInputSchema: z.ZodType<Prisma.SongCreateNestedOneWithoutAsAlbumSongInput> = z.object({
  create: z.union([ z.lazy(() => SongCreateWithoutAsAlbumSongInputSchema),z.lazy(() => SongUncheckedCreateWithoutAsAlbumSongInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => SongCreateOrConnectWithoutAsAlbumSongInputSchema).optional(),
  connect: z.lazy(() => SongWhereUniqueInputSchema).optional()
}).strict();

export const AlbumCreateNestedOneWithoutSongsInputSchema: z.ZodType<Prisma.AlbumCreateNestedOneWithoutSongsInput> = z.object({
  create: z.union([ z.lazy(() => AlbumCreateWithoutSongsInputSchema),z.lazy(() => AlbumUncheckedCreateWithoutSongsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => AlbumCreateOrConnectWithoutSongsInputSchema).optional(),
  connect: z.lazy(() => AlbumWhereUniqueInputSchema).optional()
}).strict();

export const SongUpdateOneRequiredWithoutAsAlbumSongNestedInputSchema: z.ZodType<Prisma.SongUpdateOneRequiredWithoutAsAlbumSongNestedInput> = z.object({
  create: z.union([ z.lazy(() => SongCreateWithoutAsAlbumSongInputSchema),z.lazy(() => SongUncheckedCreateWithoutAsAlbumSongInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => SongCreateOrConnectWithoutAsAlbumSongInputSchema).optional(),
  upsert: z.lazy(() => SongUpsertWithoutAsAlbumSongInputSchema).optional(),
  connect: z.lazy(() => SongWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => SongUpdateToOneWithWhereWithoutAsAlbumSongInputSchema),z.lazy(() => SongUpdateWithoutAsAlbumSongInputSchema),z.lazy(() => SongUncheckedUpdateWithoutAsAlbumSongInputSchema) ]).optional(),
}).strict();

export const AlbumUpdateOneRequiredWithoutSongsNestedInputSchema: z.ZodType<Prisma.AlbumUpdateOneRequiredWithoutSongsNestedInput> = z.object({
  create: z.union([ z.lazy(() => AlbumCreateWithoutSongsInputSchema),z.lazy(() => AlbumUncheckedCreateWithoutSongsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => AlbumCreateOrConnectWithoutSongsInputSchema).optional(),
  upsert: z.lazy(() => AlbumUpsertWithoutSongsInputSchema).optional(),
  connect: z.lazy(() => AlbumWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => AlbumUpdateToOneWithWhereWithoutSongsInputSchema),z.lazy(() => AlbumUpdateWithoutSongsInputSchema),z.lazy(() => AlbumUncheckedUpdateWithoutSongsInputSchema) ]).optional(),
}).strict();

export const SongCreateNestedOneWithoutAsPlaylistSongsInputSchema: z.ZodType<Prisma.SongCreateNestedOneWithoutAsPlaylistSongsInput> = z.object({
  create: z.union([ z.lazy(() => SongCreateWithoutAsPlaylistSongsInputSchema),z.lazy(() => SongUncheckedCreateWithoutAsPlaylistSongsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => SongCreateOrConnectWithoutAsPlaylistSongsInputSchema).optional(),
  connect: z.lazy(() => SongWhereUniqueInputSchema).optional()
}).strict();

export const PlaylistCreateNestedOneWithoutSongsInputSchema: z.ZodType<Prisma.PlaylistCreateNestedOneWithoutSongsInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistCreateWithoutSongsInputSchema),z.lazy(() => PlaylistUncheckedCreateWithoutSongsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => PlaylistCreateOrConnectWithoutSongsInputSchema).optional(),
  connect: z.lazy(() => PlaylistWhereUniqueInputSchema).optional()
}).strict();

export const SongUpdateOneRequiredWithoutAsPlaylistSongsNestedInputSchema: z.ZodType<Prisma.SongUpdateOneRequiredWithoutAsPlaylistSongsNestedInput> = z.object({
  create: z.union([ z.lazy(() => SongCreateWithoutAsPlaylistSongsInputSchema),z.lazy(() => SongUncheckedCreateWithoutAsPlaylistSongsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => SongCreateOrConnectWithoutAsPlaylistSongsInputSchema).optional(),
  upsert: z.lazy(() => SongUpsertWithoutAsPlaylistSongsInputSchema).optional(),
  connect: z.lazy(() => SongWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => SongUpdateToOneWithWhereWithoutAsPlaylistSongsInputSchema),z.lazy(() => SongUpdateWithoutAsPlaylistSongsInputSchema),z.lazy(() => SongUncheckedUpdateWithoutAsPlaylistSongsInputSchema) ]).optional(),
}).strict();

export const PlaylistUpdateOneRequiredWithoutSongsNestedInputSchema: z.ZodType<Prisma.PlaylistUpdateOneRequiredWithoutSongsNestedInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistCreateWithoutSongsInputSchema),z.lazy(() => PlaylistUncheckedCreateWithoutSongsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => PlaylistCreateOrConnectWithoutSongsInputSchema).optional(),
  upsert: z.lazy(() => PlaylistUpsertWithoutSongsInputSchema).optional(),
  connect: z.lazy(() => PlaylistWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => PlaylistUpdateToOneWithWhereWithoutSongsInputSchema),z.lazy(() => PlaylistUpdateWithoutSongsInputSchema),z.lazy(() => PlaylistUncheckedUpdateWithoutSongsInputSchema) ]).optional(),
}).strict();

export const UserCreateNestedOneWithoutPlaylistsInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutPlaylistsInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutPlaylistsInputSchema),z.lazy(() => UserUncheckedCreateWithoutPlaylistsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutPlaylistsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional()
}).strict();

export const PlaylistSongCreateNestedManyWithoutPlaylistInputSchema: z.ZodType<Prisma.PlaylistSongCreateNestedManyWithoutPlaylistInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistSongCreateWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongCreateWithoutPlaylistInputSchema).array(),z.lazy(() => PlaylistSongUncheckedCreateWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUncheckedCreateWithoutPlaylistInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PlaylistSongCreateOrConnectWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongCreateOrConnectWithoutPlaylistInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PlaylistSongCreateManyPlaylistInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const PlaylistSongUncheckedCreateNestedManyWithoutPlaylistInputSchema: z.ZodType<Prisma.PlaylistSongUncheckedCreateNestedManyWithoutPlaylistInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistSongCreateWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongCreateWithoutPlaylistInputSchema).array(),z.lazy(() => PlaylistSongUncheckedCreateWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUncheckedCreateWithoutPlaylistInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PlaylistSongCreateOrConnectWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongCreateOrConnectWithoutPlaylistInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PlaylistSongCreateManyPlaylistInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const UserUpdateOneRequiredWithoutPlaylistsNestedInputSchema: z.ZodType<Prisma.UserUpdateOneRequiredWithoutPlaylistsNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutPlaylistsInputSchema),z.lazy(() => UserUncheckedCreateWithoutPlaylistsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutPlaylistsInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutPlaylistsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutPlaylistsInputSchema),z.lazy(() => UserUpdateWithoutPlaylistsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutPlaylistsInputSchema) ]).optional(),
}).strict();

export const PlaylistSongUpdateManyWithoutPlaylistNestedInputSchema: z.ZodType<Prisma.PlaylistSongUpdateManyWithoutPlaylistNestedInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistSongCreateWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongCreateWithoutPlaylistInputSchema).array(),z.lazy(() => PlaylistSongUncheckedCreateWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUncheckedCreateWithoutPlaylistInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PlaylistSongCreateOrConnectWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongCreateOrConnectWithoutPlaylistInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => PlaylistSongUpsertWithWhereUniqueWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUpsertWithWhereUniqueWithoutPlaylistInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PlaylistSongCreateManyPlaylistInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => PlaylistSongUpdateWithWhereUniqueWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUpdateWithWhereUniqueWithoutPlaylistInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => PlaylistSongUpdateManyWithWhereWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUpdateManyWithWhereWithoutPlaylistInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => PlaylistSongScalarWhereInputSchema),z.lazy(() => PlaylistSongScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const PlaylistSongUncheckedUpdateManyWithoutPlaylistNestedInputSchema: z.ZodType<Prisma.PlaylistSongUncheckedUpdateManyWithoutPlaylistNestedInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistSongCreateWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongCreateWithoutPlaylistInputSchema).array(),z.lazy(() => PlaylistSongUncheckedCreateWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUncheckedCreateWithoutPlaylistInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PlaylistSongCreateOrConnectWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongCreateOrConnectWithoutPlaylistInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => PlaylistSongUpsertWithWhereUniqueWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUpsertWithWhereUniqueWithoutPlaylistInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PlaylistSongCreateManyPlaylistInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => PlaylistSongWhereUniqueInputSchema),z.lazy(() => PlaylistSongWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => PlaylistSongUpdateWithWhereUniqueWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUpdateWithWhereUniqueWithoutPlaylistInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => PlaylistSongUpdateManyWithWhereWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUpdateManyWithWhereWithoutPlaylistInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => PlaylistSongScalarWhereInputSchema),z.lazy(() => PlaylistSongScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const AccessTokenCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.AccessTokenCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => AccessTokenCreateWithoutUserInputSchema),z.lazy(() => AccessTokenCreateWithoutUserInputSchema).array(),z.lazy(() => AccessTokenUncheckedCreateWithoutUserInputSchema),z.lazy(() => AccessTokenUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AccessTokenCreateOrConnectWithoutUserInputSchema),z.lazy(() => AccessTokenCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AccessTokenCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => AccessTokenWhereUniqueInputSchema),z.lazy(() => AccessTokenWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const PlaylistCreateNestedManyWithoutOwnerInputSchema: z.ZodType<Prisma.PlaylistCreateNestedManyWithoutOwnerInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistCreateWithoutOwnerInputSchema),z.lazy(() => PlaylistCreateWithoutOwnerInputSchema).array(),z.lazy(() => PlaylistUncheckedCreateWithoutOwnerInputSchema),z.lazy(() => PlaylistUncheckedCreateWithoutOwnerInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PlaylistCreateOrConnectWithoutOwnerInputSchema),z.lazy(() => PlaylistCreateOrConnectWithoutOwnerInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PlaylistCreateManyOwnerInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => PlaylistWhereUniqueInputSchema),z.lazy(() => PlaylistWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const AccessTokenUncheckedCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.AccessTokenUncheckedCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => AccessTokenCreateWithoutUserInputSchema),z.lazy(() => AccessTokenCreateWithoutUserInputSchema).array(),z.lazy(() => AccessTokenUncheckedCreateWithoutUserInputSchema),z.lazy(() => AccessTokenUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AccessTokenCreateOrConnectWithoutUserInputSchema),z.lazy(() => AccessTokenCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AccessTokenCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => AccessTokenWhereUniqueInputSchema),z.lazy(() => AccessTokenWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const PlaylistUncheckedCreateNestedManyWithoutOwnerInputSchema: z.ZodType<Prisma.PlaylistUncheckedCreateNestedManyWithoutOwnerInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistCreateWithoutOwnerInputSchema),z.lazy(() => PlaylistCreateWithoutOwnerInputSchema).array(),z.lazy(() => PlaylistUncheckedCreateWithoutOwnerInputSchema),z.lazy(() => PlaylistUncheckedCreateWithoutOwnerInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PlaylistCreateOrConnectWithoutOwnerInputSchema),z.lazy(() => PlaylistCreateOrConnectWithoutOwnerInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PlaylistCreateManyOwnerInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => PlaylistWhereUniqueInputSchema),z.lazy(() => PlaylistWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const EnumRoleFieldUpdateOperationsInputSchema: z.ZodType<Prisma.EnumRoleFieldUpdateOperationsInput> = z.object({
  set: z.lazy(() => RoleSchema).optional()
}).strict();

export const AccessTokenUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.AccessTokenUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => AccessTokenCreateWithoutUserInputSchema),z.lazy(() => AccessTokenCreateWithoutUserInputSchema).array(),z.lazy(() => AccessTokenUncheckedCreateWithoutUserInputSchema),z.lazy(() => AccessTokenUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AccessTokenCreateOrConnectWithoutUserInputSchema),z.lazy(() => AccessTokenCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => AccessTokenUpsertWithWhereUniqueWithoutUserInputSchema),z.lazy(() => AccessTokenUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AccessTokenCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => AccessTokenWhereUniqueInputSchema),z.lazy(() => AccessTokenWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => AccessTokenWhereUniqueInputSchema),z.lazy(() => AccessTokenWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => AccessTokenWhereUniqueInputSchema),z.lazy(() => AccessTokenWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => AccessTokenWhereUniqueInputSchema),z.lazy(() => AccessTokenWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => AccessTokenUpdateWithWhereUniqueWithoutUserInputSchema),z.lazy(() => AccessTokenUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => AccessTokenUpdateManyWithWhereWithoutUserInputSchema),z.lazy(() => AccessTokenUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => AccessTokenScalarWhereInputSchema),z.lazy(() => AccessTokenScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const PlaylistUpdateManyWithoutOwnerNestedInputSchema: z.ZodType<Prisma.PlaylistUpdateManyWithoutOwnerNestedInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistCreateWithoutOwnerInputSchema),z.lazy(() => PlaylistCreateWithoutOwnerInputSchema).array(),z.lazy(() => PlaylistUncheckedCreateWithoutOwnerInputSchema),z.lazy(() => PlaylistUncheckedCreateWithoutOwnerInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PlaylistCreateOrConnectWithoutOwnerInputSchema),z.lazy(() => PlaylistCreateOrConnectWithoutOwnerInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => PlaylistUpsertWithWhereUniqueWithoutOwnerInputSchema),z.lazy(() => PlaylistUpsertWithWhereUniqueWithoutOwnerInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PlaylistCreateManyOwnerInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => PlaylistWhereUniqueInputSchema),z.lazy(() => PlaylistWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => PlaylistWhereUniqueInputSchema),z.lazy(() => PlaylistWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => PlaylistWhereUniqueInputSchema),z.lazy(() => PlaylistWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => PlaylistWhereUniqueInputSchema),z.lazy(() => PlaylistWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => PlaylistUpdateWithWhereUniqueWithoutOwnerInputSchema),z.lazy(() => PlaylistUpdateWithWhereUniqueWithoutOwnerInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => PlaylistUpdateManyWithWhereWithoutOwnerInputSchema),z.lazy(() => PlaylistUpdateManyWithWhereWithoutOwnerInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => PlaylistScalarWhereInputSchema),z.lazy(() => PlaylistScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const AccessTokenUncheckedUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.AccessTokenUncheckedUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => AccessTokenCreateWithoutUserInputSchema),z.lazy(() => AccessTokenCreateWithoutUserInputSchema).array(),z.lazy(() => AccessTokenUncheckedCreateWithoutUserInputSchema),z.lazy(() => AccessTokenUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AccessTokenCreateOrConnectWithoutUserInputSchema),z.lazy(() => AccessTokenCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => AccessTokenUpsertWithWhereUniqueWithoutUserInputSchema),z.lazy(() => AccessTokenUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AccessTokenCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => AccessTokenWhereUniqueInputSchema),z.lazy(() => AccessTokenWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => AccessTokenWhereUniqueInputSchema),z.lazy(() => AccessTokenWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => AccessTokenWhereUniqueInputSchema),z.lazy(() => AccessTokenWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => AccessTokenWhereUniqueInputSchema),z.lazy(() => AccessTokenWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => AccessTokenUpdateWithWhereUniqueWithoutUserInputSchema),z.lazy(() => AccessTokenUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => AccessTokenUpdateManyWithWhereWithoutUserInputSchema),z.lazy(() => AccessTokenUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => AccessTokenScalarWhereInputSchema),z.lazy(() => AccessTokenScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const PlaylistUncheckedUpdateManyWithoutOwnerNestedInputSchema: z.ZodType<Prisma.PlaylistUncheckedUpdateManyWithoutOwnerNestedInput> = z.object({
  create: z.union([ z.lazy(() => PlaylistCreateWithoutOwnerInputSchema),z.lazy(() => PlaylistCreateWithoutOwnerInputSchema).array(),z.lazy(() => PlaylistUncheckedCreateWithoutOwnerInputSchema),z.lazy(() => PlaylistUncheckedCreateWithoutOwnerInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PlaylistCreateOrConnectWithoutOwnerInputSchema),z.lazy(() => PlaylistCreateOrConnectWithoutOwnerInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => PlaylistUpsertWithWhereUniqueWithoutOwnerInputSchema),z.lazy(() => PlaylistUpsertWithWhereUniqueWithoutOwnerInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PlaylistCreateManyOwnerInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => PlaylistWhereUniqueInputSchema),z.lazy(() => PlaylistWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => PlaylistWhereUniqueInputSchema),z.lazy(() => PlaylistWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => PlaylistWhereUniqueInputSchema),z.lazy(() => PlaylistWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => PlaylistWhereUniqueInputSchema),z.lazy(() => PlaylistWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => PlaylistUpdateWithWhereUniqueWithoutOwnerInputSchema),z.lazy(() => PlaylistUpdateWithWhereUniqueWithoutOwnerInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => PlaylistUpdateManyWithWhereWithoutOwnerInputSchema),z.lazy(() => PlaylistUpdateManyWithWhereWithoutOwnerInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => PlaylistScalarWhereInputSchema),z.lazy(() => PlaylistScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const UserCreateNestedOneWithoutAccessTokensInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutAccessTokensInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutAccessTokensInputSchema),z.lazy(() => UserUncheckedCreateWithoutAccessTokensInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutAccessTokensInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional()
}).strict();

export const UserUpdateOneRequiredWithoutAccessTokensNestedInputSchema: z.ZodType<Prisma.UserUpdateOneRequiredWithoutAccessTokensNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutAccessTokensInputSchema),z.lazy(() => UserUncheckedCreateWithoutAccessTokensInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutAccessTokensInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutAccessTokensInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutAccessTokensInputSchema),z.lazy(() => UserUpdateWithoutAccessTokensInputSchema),z.lazy(() => UserUncheckedUpdateWithoutAccessTokensInputSchema) ]).optional(),
}).strict();

export const NestedUuidFilterSchema: z.ZodType<Prisma.NestedUuidFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedUuidFilterSchema) ]).optional(),
}).strict();

export const NestedDateTimeFilterSchema: z.ZodType<Prisma.NestedDateTimeFilter> = z.object({
  equals: z.coerce.date().optional(),
  in: z.coerce.date().array().optional(),
  notIn: z.coerce.date().array().optional(),
  lt: z.coerce.date().optional(),
  lte: z.coerce.date().optional(),
  gt: z.coerce.date().optional(),
  gte: z.coerce.date().optional(),
  not: z.union([ z.coerce.date(),z.lazy(() => NestedDateTimeFilterSchema) ]).optional(),
}).strict();

export const NestedUuidWithAggregatesFilterSchema: z.ZodType<Prisma.NestedUuidWithAggregatesFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedUuidWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedStringFilterSchema).optional(),
  _max: z.lazy(() => NestedStringFilterSchema).optional()
}).strict();

export const NestedIntFilterSchema: z.ZodType<Prisma.NestedIntFilter> = z.object({
  equals: z.number().optional(),
  in: z.number().array().optional(),
  notIn: z.number().array().optional(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedIntFilterSchema) ]).optional(),
}).strict();

export const NestedStringFilterSchema: z.ZodType<Prisma.NestedStringFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringFilterSchema) ]).optional(),
}).strict();

export const NestedIntNullableFilterSchema: z.ZodType<Prisma.NestedIntNullableFilter> = z.object({
  equals: z.number().optional().nullable(),
  in: z.number().array().optional().nullable(),
  notIn: z.number().array().optional().nullable(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedIntNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const NestedJsonNullableFilterSchema: z.ZodType<Prisma.NestedJsonNullableFilter> = z.object({
  equals: InputJsonValueSchema.optional(),
  path: z.string().array().optional(),
  string_contains: z.string().optional(),
  string_starts_with: z.string().optional(),
  string_ends_with: z.string().optional(),
  array_contains: InputJsonValueSchema.optional().nullable(),
  array_starts_with: InputJsonValueSchema.optional().nullable(),
  array_ends_with: InputJsonValueSchema.optional().nullable(),
  lt: InputJsonValueSchema.optional(),
  lte: InputJsonValueSchema.optional(),
  gt: InputJsonValueSchema.optional(),
  gte: InputJsonValueSchema.optional(),
  not: InputJsonValueSchema.optional()
}).strict();

export const NestedDateTimeWithAggregatesFilterSchema: z.ZodType<Prisma.NestedDateTimeWithAggregatesFilter> = z.object({
  equals: z.coerce.date().optional(),
  in: z.coerce.date().array().optional(),
  notIn: z.coerce.date().array().optional(),
  lt: z.coerce.date().optional(),
  lte: z.coerce.date().optional(),
  gt: z.coerce.date().optional(),
  gte: z.coerce.date().optional(),
  not: z.union([ z.coerce.date(),z.lazy(() => NestedDateTimeWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedDateTimeFilterSchema).optional(),
  _max: z.lazy(() => NestedDateTimeFilterSchema).optional()
}).strict();

export const NestedStringWithAggregatesFilterSchema: z.ZodType<Prisma.NestedStringWithAggregatesFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedStringFilterSchema).optional(),
  _max: z.lazy(() => NestedStringFilterSchema).optional()
}).strict();

export const NestedStringNullableFilterSchema: z.ZodType<Prisma.NestedStringNullableFilter> = z.object({
  equals: z.string().optional().nullable(),
  in: z.string().array().optional().nullable(),
  notIn: z.string().array().optional().nullable(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const NestedIntWithAggregatesFilterSchema: z.ZodType<Prisma.NestedIntWithAggregatesFilter> = z.object({
  equals: z.number().optional(),
  in: z.number().array().optional(),
  notIn: z.number().array().optional(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedIntWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _avg: z.lazy(() => NestedFloatFilterSchema).optional(),
  _sum: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedIntFilterSchema).optional(),
  _max: z.lazy(() => NestedIntFilterSchema).optional()
}).strict();

export const NestedFloatFilterSchema: z.ZodType<Prisma.NestedFloatFilter> = z.object({
  equals: z.number().optional(),
  in: z.number().array().optional(),
  notIn: z.number().array().optional(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedFloatFilterSchema) ]).optional(),
}).strict();

export const NestedStringNullableWithAggregatesFilterSchema: z.ZodType<Prisma.NestedStringNullableWithAggregatesFilter> = z.object({
  equals: z.string().optional().nullable(),
  in: z.string().array().optional().nullable(),
  notIn: z.string().array().optional().nullable(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedStringNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedStringNullableFilterSchema).optional()
}).strict();

export const NestedEnumRoleFilterSchema: z.ZodType<Prisma.NestedEnumRoleFilter> = z.object({
  equals: z.lazy(() => RoleSchema).optional(),
  in: z.lazy(() => RoleSchema).array().optional(),
  notIn: z.lazy(() => RoleSchema).array().optional(),
  not: z.union([ z.lazy(() => RoleSchema),z.lazy(() => NestedEnumRoleFilterSchema) ]).optional(),
}).strict();

export const NestedEnumRoleWithAggregatesFilterSchema: z.ZodType<Prisma.NestedEnumRoleWithAggregatesFilter> = z.object({
  equals: z.lazy(() => RoleSchema).optional(),
  in: z.lazy(() => RoleSchema).array().optional(),
  notIn: z.lazy(() => RoleSchema).array().optional(),
  not: z.union([ z.lazy(() => RoleSchema),z.lazy(() => NestedEnumRoleWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumRoleFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumRoleFilterSchema).optional()
}).strict();

export const MusicCacheCreateWithoutProviderInputSchema: z.ZodType<Prisma.MusicCacheCreateWithoutProviderInput> = z.object({
  providerToken: z.string(),
  path: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const MusicCacheUncheckedCreateWithoutProviderInputSchema: z.ZodType<Prisma.MusicCacheUncheckedCreateWithoutProviderInput> = z.object({
  providerToken: z.string(),
  path: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const MusicCacheCreateOrConnectWithoutProviderInputSchema: z.ZodType<Prisma.MusicCacheCreateOrConnectWithoutProviderInput> = z.object({
  where: z.lazy(() => MusicCacheWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => MusicCacheCreateWithoutProviderInputSchema),z.lazy(() => MusicCacheUncheckedCreateWithoutProviderInputSchema) ]),
}).strict();

export const MusicCacheCreateManyProviderInputEnvelopeSchema: z.ZodType<Prisma.MusicCacheCreateManyProviderInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => MusicCacheCreateManyProviderInputSchema),z.lazy(() => MusicCacheCreateManyProviderInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const SongCreateWithoutProviderInputSchema: z.ZodType<Prisma.SongCreateWithoutProviderInput> = z.object({
  id: z.string(),
  providerToken: z.string(),
  title: z.string(),
  length: z.number().int(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  artists: z.lazy(() => ArtistCreateNestedManyWithoutSongsInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongCreateNestedManyWithoutSongInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongCreateNestedOneWithoutSongInputSchema).optional()
}).strict();

export const SongUncheckedCreateWithoutProviderInputSchema: z.ZodType<Prisma.SongUncheckedCreateWithoutProviderInput> = z.object({
  id: z.string(),
  providerToken: z.string(),
  title: z.string(),
  length: z.number().int(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  artists: z.lazy(() => ArtistUncheckedCreateNestedManyWithoutSongsInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongUncheckedCreateNestedManyWithoutSongInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongUncheckedCreateNestedOneWithoutSongInputSchema).optional()
}).strict();

export const SongCreateOrConnectWithoutProviderInputSchema: z.ZodType<Prisma.SongCreateOrConnectWithoutProviderInput> = z.object({
  where: z.lazy(() => SongWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => SongCreateWithoutProviderInputSchema),z.lazy(() => SongUncheckedCreateWithoutProviderInputSchema) ]),
}).strict();

export const SongCreateManyProviderInputEnvelopeSchema: z.ZodType<Prisma.SongCreateManyProviderInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => SongCreateManyProviderInputSchema),z.lazy(() => SongCreateManyProviderInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const MusicCacheUpsertWithWhereUniqueWithoutProviderInputSchema: z.ZodType<Prisma.MusicCacheUpsertWithWhereUniqueWithoutProviderInput> = z.object({
  where: z.lazy(() => MusicCacheWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => MusicCacheUpdateWithoutProviderInputSchema),z.lazy(() => MusicCacheUncheckedUpdateWithoutProviderInputSchema) ]),
  create: z.union([ z.lazy(() => MusicCacheCreateWithoutProviderInputSchema),z.lazy(() => MusicCacheUncheckedCreateWithoutProviderInputSchema) ]),
}).strict();

export const MusicCacheUpdateWithWhereUniqueWithoutProviderInputSchema: z.ZodType<Prisma.MusicCacheUpdateWithWhereUniqueWithoutProviderInput> = z.object({
  where: z.lazy(() => MusicCacheWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => MusicCacheUpdateWithoutProviderInputSchema),z.lazy(() => MusicCacheUncheckedUpdateWithoutProviderInputSchema) ]),
}).strict();

export const MusicCacheUpdateManyWithWhereWithoutProviderInputSchema: z.ZodType<Prisma.MusicCacheUpdateManyWithWhereWithoutProviderInput> = z.object({
  where: z.lazy(() => MusicCacheScalarWhereInputSchema),
  data: z.union([ z.lazy(() => MusicCacheUpdateManyMutationInputSchema),z.lazy(() => MusicCacheUncheckedUpdateManyWithoutProviderInputSchema) ]),
}).strict();

export const MusicCacheScalarWhereInputSchema: z.ZodType<Prisma.MusicCacheScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => MusicCacheScalarWhereInputSchema),z.lazy(() => MusicCacheScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => MusicCacheScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MusicCacheScalarWhereInputSchema),z.lazy(() => MusicCacheScalarWhereInputSchema).array() ]).optional(),
  providerId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  providerToken: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  path: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const SongUpsertWithWhereUniqueWithoutProviderInputSchema: z.ZodType<Prisma.SongUpsertWithWhereUniqueWithoutProviderInput> = z.object({
  where: z.lazy(() => SongWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => SongUpdateWithoutProviderInputSchema),z.lazy(() => SongUncheckedUpdateWithoutProviderInputSchema) ]),
  create: z.union([ z.lazy(() => SongCreateWithoutProviderInputSchema),z.lazy(() => SongUncheckedCreateWithoutProviderInputSchema) ]),
}).strict();

export const SongUpdateWithWhereUniqueWithoutProviderInputSchema: z.ZodType<Prisma.SongUpdateWithWhereUniqueWithoutProviderInput> = z.object({
  where: z.lazy(() => SongWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => SongUpdateWithoutProviderInputSchema),z.lazy(() => SongUncheckedUpdateWithoutProviderInputSchema) ]),
}).strict();

export const SongUpdateManyWithWhereWithoutProviderInputSchema: z.ZodType<Prisma.SongUpdateManyWithWhereWithoutProviderInput> = z.object({
  where: z.lazy(() => SongScalarWhereInputSchema),
  data: z.union([ z.lazy(() => SongUpdateManyMutationInputSchema),z.lazy(() => SongUncheckedUpdateManyWithoutProviderInputSchema) ]),
}).strict();

export const SongScalarWhereInputSchema: z.ZodType<Prisma.SongScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => SongScalarWhereInputSchema),z.lazy(() => SongScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => SongScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => SongScalarWhereInputSchema),z.lazy(() => SongScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  providerId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  providerToken: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  title: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  length: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  coverImagePath: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const MusicProviderCreateWithoutCachesInputSchema: z.ZodType<Prisma.MusicProviderCreateWithoutCachesInput> = z.object({
  id: z.string().uuid().optional(),
  classId: z.string(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  songs: z.lazy(() => SongCreateNestedManyWithoutProviderInputSchema).optional()
}).strict();

export const MusicProviderUncheckedCreateWithoutCachesInputSchema: z.ZodType<Prisma.MusicProviderUncheckedCreateWithoutCachesInput> = z.object({
  id: z.string().uuid().optional(),
  classId: z.string(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  songs: z.lazy(() => SongUncheckedCreateNestedManyWithoutProviderInputSchema).optional()
}).strict();

export const MusicProviderCreateOrConnectWithoutCachesInputSchema: z.ZodType<Prisma.MusicProviderCreateOrConnectWithoutCachesInput> = z.object({
  where: z.lazy(() => MusicProviderWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => MusicProviderCreateWithoutCachesInputSchema),z.lazy(() => MusicProviderUncheckedCreateWithoutCachesInputSchema) ]),
}).strict();

export const MusicProviderUpsertWithoutCachesInputSchema: z.ZodType<Prisma.MusicProviderUpsertWithoutCachesInput> = z.object({
  update: z.union([ z.lazy(() => MusicProviderUpdateWithoutCachesInputSchema),z.lazy(() => MusicProviderUncheckedUpdateWithoutCachesInputSchema) ]),
  create: z.union([ z.lazy(() => MusicProviderCreateWithoutCachesInputSchema),z.lazy(() => MusicProviderUncheckedCreateWithoutCachesInputSchema) ]),
  where: z.lazy(() => MusicProviderWhereInputSchema).optional()
}).strict();

export const MusicProviderUpdateToOneWithWhereWithoutCachesInputSchema: z.ZodType<Prisma.MusicProviderUpdateToOneWithWhereWithoutCachesInput> = z.object({
  where: z.lazy(() => MusicProviderWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => MusicProviderUpdateWithoutCachesInputSchema),z.lazy(() => MusicProviderUncheckedUpdateWithoutCachesInputSchema) ]),
}).strict();

export const MusicProviderUpdateWithoutCachesInputSchema: z.ZodType<Prisma.MusicProviderUpdateWithoutCachesInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  classId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  songs: z.lazy(() => SongUpdateManyWithoutProviderNestedInputSchema).optional()
}).strict();

export const MusicProviderUncheckedUpdateWithoutCachesInputSchema: z.ZodType<Prisma.MusicProviderUncheckedUpdateWithoutCachesInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  classId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  songs: z.lazy(() => SongUncheckedUpdateManyWithoutProviderNestedInputSchema).optional()
}).strict();

export const MusicProviderCreateWithoutSongsInputSchema: z.ZodType<Prisma.MusicProviderCreateWithoutSongsInput> = z.object({
  id: z.string().uuid().optional(),
  classId: z.string(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  caches: z.lazy(() => MusicCacheCreateNestedManyWithoutProviderInputSchema).optional()
}).strict();

export const MusicProviderUncheckedCreateWithoutSongsInputSchema: z.ZodType<Prisma.MusicProviderUncheckedCreateWithoutSongsInput> = z.object({
  id: z.string().uuid().optional(),
  classId: z.string(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  caches: z.lazy(() => MusicCacheUncheckedCreateNestedManyWithoutProviderInputSchema).optional()
}).strict();

export const MusicProviderCreateOrConnectWithoutSongsInputSchema: z.ZodType<Prisma.MusicProviderCreateOrConnectWithoutSongsInput> = z.object({
  where: z.lazy(() => MusicProviderWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => MusicProviderCreateWithoutSongsInputSchema),z.lazy(() => MusicProviderUncheckedCreateWithoutSongsInputSchema) ]),
}).strict();

export const ArtistCreateWithoutSongsInputSchema: z.ZodType<Prisma.ArtistCreateWithoutSongsInput> = z.object({
  id: z.string(),
  name: z.string(),
  avatarPath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const ArtistUncheckedCreateWithoutSongsInputSchema: z.ZodType<Prisma.ArtistUncheckedCreateWithoutSongsInput> = z.object({
  id: z.string(),
  name: z.string(),
  avatarPath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const ArtistCreateOrConnectWithoutSongsInputSchema: z.ZodType<Prisma.ArtistCreateOrConnectWithoutSongsInput> = z.object({
  where: z.lazy(() => ArtistWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ArtistCreateWithoutSongsInputSchema),z.lazy(() => ArtistUncheckedCreateWithoutSongsInputSchema) ]),
}).strict();

export const PlaylistSongCreateWithoutSongInputSchema: z.ZodType<Prisma.PlaylistSongCreateWithoutSongInput> = z.object({
  id: z.string().uuid().optional(),
  positionInPlaylist: z.number().int(),
  addedAt: z.coerce.date().optional(),
  playlist: z.lazy(() => PlaylistCreateNestedOneWithoutSongsInputSchema)
}).strict();

export const PlaylistSongUncheckedCreateWithoutSongInputSchema: z.ZodType<Prisma.PlaylistSongUncheckedCreateWithoutSongInput> = z.object({
  id: z.string().uuid().optional(),
  playlistId: z.string(),
  positionInPlaylist: z.number().int(),
  addedAt: z.coerce.date().optional()
}).strict();

export const PlaylistSongCreateOrConnectWithoutSongInputSchema: z.ZodType<Prisma.PlaylistSongCreateOrConnectWithoutSongInput> = z.object({
  where: z.lazy(() => PlaylistSongWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => PlaylistSongCreateWithoutSongInputSchema),z.lazy(() => PlaylistSongUncheckedCreateWithoutSongInputSchema) ]),
}).strict();

export const PlaylistSongCreateManySongInputEnvelopeSchema: z.ZodType<Prisma.PlaylistSongCreateManySongInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => PlaylistSongCreateManySongInputSchema),z.lazy(() => PlaylistSongCreateManySongInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const AlbumSongCreateWithoutSongInputSchema: z.ZodType<Prisma.AlbumSongCreateWithoutSongInput> = z.object({
  id: z.string().uuid().optional(),
  positionInAlbum: z.number().int(),
  album: z.lazy(() => AlbumCreateNestedOneWithoutSongsInputSchema)
}).strict();

export const AlbumSongUncheckedCreateWithoutSongInputSchema: z.ZodType<Prisma.AlbumSongUncheckedCreateWithoutSongInput> = z.object({
  id: z.string().uuid().optional(),
  albumId: z.string(),
  positionInAlbum: z.number().int()
}).strict();

export const AlbumSongCreateOrConnectWithoutSongInputSchema: z.ZodType<Prisma.AlbumSongCreateOrConnectWithoutSongInput> = z.object({
  where: z.lazy(() => AlbumSongWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => AlbumSongCreateWithoutSongInputSchema),z.lazy(() => AlbumSongUncheckedCreateWithoutSongInputSchema) ]),
}).strict();

export const MusicProviderUpsertWithoutSongsInputSchema: z.ZodType<Prisma.MusicProviderUpsertWithoutSongsInput> = z.object({
  update: z.union([ z.lazy(() => MusicProviderUpdateWithoutSongsInputSchema),z.lazy(() => MusicProviderUncheckedUpdateWithoutSongsInputSchema) ]),
  create: z.union([ z.lazy(() => MusicProviderCreateWithoutSongsInputSchema),z.lazy(() => MusicProviderUncheckedCreateWithoutSongsInputSchema) ]),
  where: z.lazy(() => MusicProviderWhereInputSchema).optional()
}).strict();

export const MusicProviderUpdateToOneWithWhereWithoutSongsInputSchema: z.ZodType<Prisma.MusicProviderUpdateToOneWithWhereWithoutSongsInput> = z.object({
  where: z.lazy(() => MusicProviderWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => MusicProviderUpdateWithoutSongsInputSchema),z.lazy(() => MusicProviderUncheckedUpdateWithoutSongsInputSchema) ]),
}).strict();

export const MusicProviderUpdateWithoutSongsInputSchema: z.ZodType<Prisma.MusicProviderUpdateWithoutSongsInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  classId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  caches: z.lazy(() => MusicCacheUpdateManyWithoutProviderNestedInputSchema).optional()
}).strict();

export const MusicProviderUncheckedUpdateWithoutSongsInputSchema: z.ZodType<Prisma.MusicProviderUncheckedUpdateWithoutSongsInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  classId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  options: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  caches: z.lazy(() => MusicCacheUncheckedUpdateManyWithoutProviderNestedInputSchema).optional()
}).strict();

export const ArtistUpsertWithWhereUniqueWithoutSongsInputSchema: z.ZodType<Prisma.ArtistUpsertWithWhereUniqueWithoutSongsInput> = z.object({
  where: z.lazy(() => ArtistWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => ArtistUpdateWithoutSongsInputSchema),z.lazy(() => ArtistUncheckedUpdateWithoutSongsInputSchema) ]),
  create: z.union([ z.lazy(() => ArtistCreateWithoutSongsInputSchema),z.lazy(() => ArtistUncheckedCreateWithoutSongsInputSchema) ]),
}).strict();

export const ArtistUpdateWithWhereUniqueWithoutSongsInputSchema: z.ZodType<Prisma.ArtistUpdateWithWhereUniqueWithoutSongsInput> = z.object({
  where: z.lazy(() => ArtistWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => ArtistUpdateWithoutSongsInputSchema),z.lazy(() => ArtistUncheckedUpdateWithoutSongsInputSchema) ]),
}).strict();

export const ArtistUpdateManyWithWhereWithoutSongsInputSchema: z.ZodType<Prisma.ArtistUpdateManyWithWhereWithoutSongsInput> = z.object({
  where: z.lazy(() => ArtistScalarWhereInputSchema),
  data: z.union([ z.lazy(() => ArtistUpdateManyMutationInputSchema),z.lazy(() => ArtistUncheckedUpdateManyWithoutSongsInputSchema) ]),
}).strict();

export const ArtistScalarWhereInputSchema: z.ZodType<Prisma.ArtistScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => ArtistScalarWhereInputSchema),z.lazy(() => ArtistScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => ArtistScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ArtistScalarWhereInputSchema),z.lazy(() => ArtistScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  avatarPath: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const PlaylistSongUpsertWithWhereUniqueWithoutSongInputSchema: z.ZodType<Prisma.PlaylistSongUpsertWithWhereUniqueWithoutSongInput> = z.object({
  where: z.lazy(() => PlaylistSongWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => PlaylistSongUpdateWithoutSongInputSchema),z.lazy(() => PlaylistSongUncheckedUpdateWithoutSongInputSchema) ]),
  create: z.union([ z.lazy(() => PlaylistSongCreateWithoutSongInputSchema),z.lazy(() => PlaylistSongUncheckedCreateWithoutSongInputSchema) ]),
}).strict();

export const PlaylistSongUpdateWithWhereUniqueWithoutSongInputSchema: z.ZodType<Prisma.PlaylistSongUpdateWithWhereUniqueWithoutSongInput> = z.object({
  where: z.lazy(() => PlaylistSongWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => PlaylistSongUpdateWithoutSongInputSchema),z.lazy(() => PlaylistSongUncheckedUpdateWithoutSongInputSchema) ]),
}).strict();

export const PlaylistSongUpdateManyWithWhereWithoutSongInputSchema: z.ZodType<Prisma.PlaylistSongUpdateManyWithWhereWithoutSongInput> = z.object({
  where: z.lazy(() => PlaylistSongScalarWhereInputSchema),
  data: z.union([ z.lazy(() => PlaylistSongUpdateManyMutationInputSchema),z.lazy(() => PlaylistSongUncheckedUpdateManyWithoutSongInputSchema) ]),
}).strict();

export const PlaylistSongScalarWhereInputSchema: z.ZodType<Prisma.PlaylistSongScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => PlaylistSongScalarWhereInputSchema),z.lazy(() => PlaylistSongScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => PlaylistSongScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => PlaylistSongScalarWhereInputSchema),z.lazy(() => PlaylistSongScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  songId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  playlistId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  positionInPlaylist: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  addedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const AlbumSongUpsertWithoutSongInputSchema: z.ZodType<Prisma.AlbumSongUpsertWithoutSongInput> = z.object({
  update: z.union([ z.lazy(() => AlbumSongUpdateWithoutSongInputSchema),z.lazy(() => AlbumSongUncheckedUpdateWithoutSongInputSchema) ]),
  create: z.union([ z.lazy(() => AlbumSongCreateWithoutSongInputSchema),z.lazy(() => AlbumSongUncheckedCreateWithoutSongInputSchema) ]),
  where: z.lazy(() => AlbumSongWhereInputSchema).optional()
}).strict();

export const AlbumSongUpdateToOneWithWhereWithoutSongInputSchema: z.ZodType<Prisma.AlbumSongUpdateToOneWithWhereWithoutSongInput> = z.object({
  where: z.lazy(() => AlbumSongWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => AlbumSongUpdateWithoutSongInputSchema),z.lazy(() => AlbumSongUncheckedUpdateWithoutSongInputSchema) ]),
}).strict();

export const AlbumSongUpdateWithoutSongInputSchema: z.ZodType<Prisma.AlbumSongUpdateWithoutSongInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInAlbum: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  album: z.lazy(() => AlbumUpdateOneRequiredWithoutSongsNestedInputSchema).optional()
}).strict();

export const AlbumSongUncheckedUpdateWithoutSongInputSchema: z.ZodType<Prisma.AlbumSongUncheckedUpdateWithoutSongInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  albumId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInAlbum: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const SongCreateWithoutArtistsInputSchema: z.ZodType<Prisma.SongCreateWithoutArtistsInput> = z.object({
  id: z.string(),
  providerToken: z.string(),
  title: z.string(),
  length: z.number().int(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  provider: z.lazy(() => MusicProviderCreateNestedOneWithoutSongsInputSchema),
  asPlaylistSongs: z.lazy(() => PlaylistSongCreateNestedManyWithoutSongInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongCreateNestedOneWithoutSongInputSchema).optional()
}).strict();

export const SongUncheckedCreateWithoutArtistsInputSchema: z.ZodType<Prisma.SongUncheckedCreateWithoutArtistsInput> = z.object({
  id: z.string(),
  providerId: z.string(),
  providerToken: z.string(),
  title: z.string(),
  length: z.number().int(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongUncheckedCreateNestedManyWithoutSongInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongUncheckedCreateNestedOneWithoutSongInputSchema).optional()
}).strict();

export const SongCreateOrConnectWithoutArtistsInputSchema: z.ZodType<Prisma.SongCreateOrConnectWithoutArtistsInput> = z.object({
  where: z.lazy(() => SongWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => SongCreateWithoutArtistsInputSchema),z.lazy(() => SongUncheckedCreateWithoutArtistsInputSchema) ]),
}).strict();

export const SongUpsertWithWhereUniqueWithoutArtistsInputSchema: z.ZodType<Prisma.SongUpsertWithWhereUniqueWithoutArtistsInput> = z.object({
  where: z.lazy(() => SongWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => SongUpdateWithoutArtistsInputSchema),z.lazy(() => SongUncheckedUpdateWithoutArtistsInputSchema) ]),
  create: z.union([ z.lazy(() => SongCreateWithoutArtistsInputSchema),z.lazy(() => SongUncheckedCreateWithoutArtistsInputSchema) ]),
}).strict();

export const SongUpdateWithWhereUniqueWithoutArtistsInputSchema: z.ZodType<Prisma.SongUpdateWithWhereUniqueWithoutArtistsInput> = z.object({
  where: z.lazy(() => SongWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => SongUpdateWithoutArtistsInputSchema),z.lazy(() => SongUncheckedUpdateWithoutArtistsInputSchema) ]),
}).strict();

export const SongUpdateManyWithWhereWithoutArtistsInputSchema: z.ZodType<Prisma.SongUpdateManyWithWhereWithoutArtistsInput> = z.object({
  where: z.lazy(() => SongScalarWhereInputSchema),
  data: z.union([ z.lazy(() => SongUpdateManyMutationInputSchema),z.lazy(() => SongUncheckedUpdateManyWithoutArtistsInputSchema) ]),
}).strict();

export const AlbumSongCreateWithoutAlbumInputSchema: z.ZodType<Prisma.AlbumSongCreateWithoutAlbumInput> = z.object({
  id: z.string().uuid().optional(),
  positionInAlbum: z.number().int(),
  song: z.lazy(() => SongCreateNestedOneWithoutAsAlbumSongInputSchema)
}).strict();

export const AlbumSongUncheckedCreateWithoutAlbumInputSchema: z.ZodType<Prisma.AlbumSongUncheckedCreateWithoutAlbumInput> = z.object({
  id: z.string().uuid().optional(),
  songId: z.string(),
  positionInAlbum: z.number().int()
}).strict();

export const AlbumSongCreateOrConnectWithoutAlbumInputSchema: z.ZodType<Prisma.AlbumSongCreateOrConnectWithoutAlbumInput> = z.object({
  where: z.lazy(() => AlbumSongWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => AlbumSongCreateWithoutAlbumInputSchema),z.lazy(() => AlbumSongUncheckedCreateWithoutAlbumInputSchema) ]),
}).strict();

export const AlbumSongCreateManyAlbumInputEnvelopeSchema: z.ZodType<Prisma.AlbumSongCreateManyAlbumInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => AlbumSongCreateManyAlbumInputSchema),z.lazy(() => AlbumSongCreateManyAlbumInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const AlbumSongUpsertWithWhereUniqueWithoutAlbumInputSchema: z.ZodType<Prisma.AlbumSongUpsertWithWhereUniqueWithoutAlbumInput> = z.object({
  where: z.lazy(() => AlbumSongWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => AlbumSongUpdateWithoutAlbumInputSchema),z.lazy(() => AlbumSongUncheckedUpdateWithoutAlbumInputSchema) ]),
  create: z.union([ z.lazy(() => AlbumSongCreateWithoutAlbumInputSchema),z.lazy(() => AlbumSongUncheckedCreateWithoutAlbumInputSchema) ]),
}).strict();

export const AlbumSongUpdateWithWhereUniqueWithoutAlbumInputSchema: z.ZodType<Prisma.AlbumSongUpdateWithWhereUniqueWithoutAlbumInput> = z.object({
  where: z.lazy(() => AlbumSongWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => AlbumSongUpdateWithoutAlbumInputSchema),z.lazy(() => AlbumSongUncheckedUpdateWithoutAlbumInputSchema) ]),
}).strict();

export const AlbumSongUpdateManyWithWhereWithoutAlbumInputSchema: z.ZodType<Prisma.AlbumSongUpdateManyWithWhereWithoutAlbumInput> = z.object({
  where: z.lazy(() => AlbumSongScalarWhereInputSchema),
  data: z.union([ z.lazy(() => AlbumSongUpdateManyMutationInputSchema),z.lazy(() => AlbumSongUncheckedUpdateManyWithoutAlbumInputSchema) ]),
}).strict();

export const AlbumSongScalarWhereInputSchema: z.ZodType<Prisma.AlbumSongScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => AlbumSongScalarWhereInputSchema),z.lazy(() => AlbumSongScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AlbumSongScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AlbumSongScalarWhereInputSchema),z.lazy(() => AlbumSongScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  songId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  albumId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  positionInAlbum: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
}).strict();

export const SongCreateWithoutAsAlbumSongInputSchema: z.ZodType<Prisma.SongCreateWithoutAsAlbumSongInput> = z.object({
  id: z.string(),
  providerToken: z.string(),
  title: z.string(),
  length: z.number().int(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  provider: z.lazy(() => MusicProviderCreateNestedOneWithoutSongsInputSchema),
  artists: z.lazy(() => ArtistCreateNestedManyWithoutSongsInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongCreateNestedManyWithoutSongInputSchema).optional()
}).strict();

export const SongUncheckedCreateWithoutAsAlbumSongInputSchema: z.ZodType<Prisma.SongUncheckedCreateWithoutAsAlbumSongInput> = z.object({
  id: z.string(),
  providerId: z.string(),
  providerToken: z.string(),
  title: z.string(),
  length: z.number().int(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  artists: z.lazy(() => ArtistUncheckedCreateNestedManyWithoutSongsInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongUncheckedCreateNestedManyWithoutSongInputSchema).optional()
}).strict();

export const SongCreateOrConnectWithoutAsAlbumSongInputSchema: z.ZodType<Prisma.SongCreateOrConnectWithoutAsAlbumSongInput> = z.object({
  where: z.lazy(() => SongWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => SongCreateWithoutAsAlbumSongInputSchema),z.lazy(() => SongUncheckedCreateWithoutAsAlbumSongInputSchema) ]),
}).strict();

export const AlbumCreateWithoutSongsInputSchema: z.ZodType<Prisma.AlbumCreateWithoutSongsInput> = z.object({
  id: z.string(),
  title: z.string(),
  albumArtists: z.string(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const AlbumUncheckedCreateWithoutSongsInputSchema: z.ZodType<Prisma.AlbumUncheckedCreateWithoutSongsInput> = z.object({
  id: z.string(),
  title: z.string(),
  albumArtists: z.string(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const AlbumCreateOrConnectWithoutSongsInputSchema: z.ZodType<Prisma.AlbumCreateOrConnectWithoutSongsInput> = z.object({
  where: z.lazy(() => AlbumWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => AlbumCreateWithoutSongsInputSchema),z.lazy(() => AlbumUncheckedCreateWithoutSongsInputSchema) ]),
}).strict();

export const SongUpsertWithoutAsAlbumSongInputSchema: z.ZodType<Prisma.SongUpsertWithoutAsAlbumSongInput> = z.object({
  update: z.union([ z.lazy(() => SongUpdateWithoutAsAlbumSongInputSchema),z.lazy(() => SongUncheckedUpdateWithoutAsAlbumSongInputSchema) ]),
  create: z.union([ z.lazy(() => SongCreateWithoutAsAlbumSongInputSchema),z.lazy(() => SongUncheckedCreateWithoutAsAlbumSongInputSchema) ]),
  where: z.lazy(() => SongWhereInputSchema).optional()
}).strict();

export const SongUpdateToOneWithWhereWithoutAsAlbumSongInputSchema: z.ZodType<Prisma.SongUpdateToOneWithWhereWithoutAsAlbumSongInput> = z.object({
  where: z.lazy(() => SongWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => SongUpdateWithoutAsAlbumSongInputSchema),z.lazy(() => SongUncheckedUpdateWithoutAsAlbumSongInputSchema) ]),
}).strict();

export const SongUpdateWithoutAsAlbumSongInputSchema: z.ZodType<Prisma.SongUpdateWithoutAsAlbumSongInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  provider: z.lazy(() => MusicProviderUpdateOneRequiredWithoutSongsNestedInputSchema).optional(),
  artists: z.lazy(() => ArtistUpdateManyWithoutSongsNestedInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongUpdateManyWithoutSongNestedInputSchema).optional()
}).strict();

export const SongUncheckedUpdateWithoutAsAlbumSongInputSchema: z.ZodType<Prisma.SongUncheckedUpdateWithoutAsAlbumSongInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  artists: z.lazy(() => ArtistUncheckedUpdateManyWithoutSongsNestedInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongUncheckedUpdateManyWithoutSongNestedInputSchema).optional()
}).strict();

export const AlbumUpsertWithoutSongsInputSchema: z.ZodType<Prisma.AlbumUpsertWithoutSongsInput> = z.object({
  update: z.union([ z.lazy(() => AlbumUpdateWithoutSongsInputSchema),z.lazy(() => AlbumUncheckedUpdateWithoutSongsInputSchema) ]),
  create: z.union([ z.lazy(() => AlbumCreateWithoutSongsInputSchema),z.lazy(() => AlbumUncheckedCreateWithoutSongsInputSchema) ]),
  where: z.lazy(() => AlbumWhereInputSchema).optional()
}).strict();

export const AlbumUpdateToOneWithWhereWithoutSongsInputSchema: z.ZodType<Prisma.AlbumUpdateToOneWithWhereWithoutSongsInput> = z.object({
  where: z.lazy(() => AlbumWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => AlbumUpdateWithoutSongsInputSchema),z.lazy(() => AlbumUncheckedUpdateWithoutSongsInputSchema) ]),
}).strict();

export const AlbumUpdateWithoutSongsInputSchema: z.ZodType<Prisma.AlbumUpdateWithoutSongsInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  albumArtists: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AlbumUncheckedUpdateWithoutSongsInputSchema: z.ZodType<Prisma.AlbumUncheckedUpdateWithoutSongsInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  albumArtists: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const SongCreateWithoutAsPlaylistSongsInputSchema: z.ZodType<Prisma.SongCreateWithoutAsPlaylistSongsInput> = z.object({
  id: z.string(),
  providerToken: z.string(),
  title: z.string(),
  length: z.number().int(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  provider: z.lazy(() => MusicProviderCreateNestedOneWithoutSongsInputSchema),
  artists: z.lazy(() => ArtistCreateNestedManyWithoutSongsInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongCreateNestedOneWithoutSongInputSchema).optional()
}).strict();

export const SongUncheckedCreateWithoutAsPlaylistSongsInputSchema: z.ZodType<Prisma.SongUncheckedCreateWithoutAsPlaylistSongsInput> = z.object({
  id: z.string(),
  providerId: z.string(),
  providerToken: z.string(),
  title: z.string(),
  length: z.number().int(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  artists: z.lazy(() => ArtistUncheckedCreateNestedManyWithoutSongsInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongUncheckedCreateNestedOneWithoutSongInputSchema).optional()
}).strict();

export const SongCreateOrConnectWithoutAsPlaylistSongsInputSchema: z.ZodType<Prisma.SongCreateOrConnectWithoutAsPlaylistSongsInput> = z.object({
  where: z.lazy(() => SongWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => SongCreateWithoutAsPlaylistSongsInputSchema),z.lazy(() => SongUncheckedCreateWithoutAsPlaylistSongsInputSchema) ]),
}).strict();

export const PlaylistCreateWithoutSongsInputSchema: z.ZodType<Prisma.PlaylistCreateWithoutSongsInput> = z.object({
  id: z.string().uuid().optional(),
  name: z.string(),
  description: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  owner: z.lazy(() => UserCreateNestedOneWithoutPlaylistsInputSchema)
}).strict();

export const PlaylistUncheckedCreateWithoutSongsInputSchema: z.ZodType<Prisma.PlaylistUncheckedCreateWithoutSongsInput> = z.object({
  id: z.string().uuid().optional(),
  name: z.string(),
  description: z.string().optional(),
  ownerId: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const PlaylistCreateOrConnectWithoutSongsInputSchema: z.ZodType<Prisma.PlaylistCreateOrConnectWithoutSongsInput> = z.object({
  where: z.lazy(() => PlaylistWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => PlaylistCreateWithoutSongsInputSchema),z.lazy(() => PlaylistUncheckedCreateWithoutSongsInputSchema) ]),
}).strict();

export const SongUpsertWithoutAsPlaylistSongsInputSchema: z.ZodType<Prisma.SongUpsertWithoutAsPlaylistSongsInput> = z.object({
  update: z.union([ z.lazy(() => SongUpdateWithoutAsPlaylistSongsInputSchema),z.lazy(() => SongUncheckedUpdateWithoutAsPlaylistSongsInputSchema) ]),
  create: z.union([ z.lazy(() => SongCreateWithoutAsPlaylistSongsInputSchema),z.lazy(() => SongUncheckedCreateWithoutAsPlaylistSongsInputSchema) ]),
  where: z.lazy(() => SongWhereInputSchema).optional()
}).strict();

export const SongUpdateToOneWithWhereWithoutAsPlaylistSongsInputSchema: z.ZodType<Prisma.SongUpdateToOneWithWhereWithoutAsPlaylistSongsInput> = z.object({
  where: z.lazy(() => SongWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => SongUpdateWithoutAsPlaylistSongsInputSchema),z.lazy(() => SongUncheckedUpdateWithoutAsPlaylistSongsInputSchema) ]),
}).strict();

export const SongUpdateWithoutAsPlaylistSongsInputSchema: z.ZodType<Prisma.SongUpdateWithoutAsPlaylistSongsInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  provider: z.lazy(() => MusicProviderUpdateOneRequiredWithoutSongsNestedInputSchema).optional(),
  artists: z.lazy(() => ArtistUpdateManyWithoutSongsNestedInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongUpdateOneWithoutSongNestedInputSchema).optional()
}).strict();

export const SongUncheckedUpdateWithoutAsPlaylistSongsInputSchema: z.ZodType<Prisma.SongUncheckedUpdateWithoutAsPlaylistSongsInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  artists: z.lazy(() => ArtistUncheckedUpdateManyWithoutSongsNestedInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongUncheckedUpdateOneWithoutSongNestedInputSchema).optional()
}).strict();

export const PlaylistUpsertWithoutSongsInputSchema: z.ZodType<Prisma.PlaylistUpsertWithoutSongsInput> = z.object({
  update: z.union([ z.lazy(() => PlaylistUpdateWithoutSongsInputSchema),z.lazy(() => PlaylistUncheckedUpdateWithoutSongsInputSchema) ]),
  create: z.union([ z.lazy(() => PlaylistCreateWithoutSongsInputSchema),z.lazy(() => PlaylistUncheckedCreateWithoutSongsInputSchema) ]),
  where: z.lazy(() => PlaylistWhereInputSchema).optional()
}).strict();

export const PlaylistUpdateToOneWithWhereWithoutSongsInputSchema: z.ZodType<Prisma.PlaylistUpdateToOneWithWhereWithoutSongsInput> = z.object({
  where: z.lazy(() => PlaylistWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => PlaylistUpdateWithoutSongsInputSchema),z.lazy(() => PlaylistUncheckedUpdateWithoutSongsInputSchema) ]),
}).strict();

export const PlaylistUpdateWithoutSongsInputSchema: z.ZodType<Prisma.PlaylistUpdateWithoutSongsInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  description: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  owner: z.lazy(() => UserUpdateOneRequiredWithoutPlaylistsNestedInputSchema).optional()
}).strict();

export const PlaylistUncheckedUpdateWithoutSongsInputSchema: z.ZodType<Prisma.PlaylistUncheckedUpdateWithoutSongsInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  description: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  ownerId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const UserCreateWithoutPlaylistsInputSchema: z.ZodType<Prisma.UserCreateWithoutPlaylistsInput> = z.object({
  id: z.string().uuid().optional(),
  userName: z.string(),
  displayName: z.string(),
  passwordHash: z.string(),
  role: z.lazy(() => RoleSchema),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  accessTokens: z.lazy(() => AccessTokenCreateNestedManyWithoutUserInputSchema).optional()
}).strict();

export const UserUncheckedCreateWithoutPlaylistsInputSchema: z.ZodType<Prisma.UserUncheckedCreateWithoutPlaylistsInput> = z.object({
  id: z.string().uuid().optional(),
  userName: z.string(),
  displayName: z.string(),
  passwordHash: z.string(),
  role: z.lazy(() => RoleSchema),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  accessTokens: z.lazy(() => AccessTokenUncheckedCreateNestedManyWithoutUserInputSchema).optional()
}).strict();

export const UserCreateOrConnectWithoutPlaylistsInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutPlaylistsInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutPlaylistsInputSchema),z.lazy(() => UserUncheckedCreateWithoutPlaylistsInputSchema) ]),
}).strict();

export const PlaylistSongCreateWithoutPlaylistInputSchema: z.ZodType<Prisma.PlaylistSongCreateWithoutPlaylistInput> = z.object({
  id: z.string().uuid().optional(),
  positionInPlaylist: z.number().int(),
  addedAt: z.coerce.date().optional(),
  song: z.lazy(() => SongCreateNestedOneWithoutAsPlaylistSongsInputSchema)
}).strict();

export const PlaylistSongUncheckedCreateWithoutPlaylistInputSchema: z.ZodType<Prisma.PlaylistSongUncheckedCreateWithoutPlaylistInput> = z.object({
  id: z.string().uuid().optional(),
  songId: z.string(),
  positionInPlaylist: z.number().int(),
  addedAt: z.coerce.date().optional()
}).strict();

export const PlaylistSongCreateOrConnectWithoutPlaylistInputSchema: z.ZodType<Prisma.PlaylistSongCreateOrConnectWithoutPlaylistInput> = z.object({
  where: z.lazy(() => PlaylistSongWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => PlaylistSongCreateWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUncheckedCreateWithoutPlaylistInputSchema) ]),
}).strict();

export const PlaylistSongCreateManyPlaylistInputEnvelopeSchema: z.ZodType<Prisma.PlaylistSongCreateManyPlaylistInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => PlaylistSongCreateManyPlaylistInputSchema),z.lazy(() => PlaylistSongCreateManyPlaylistInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const UserUpsertWithoutPlaylistsInputSchema: z.ZodType<Prisma.UserUpsertWithoutPlaylistsInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutPlaylistsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutPlaylistsInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutPlaylistsInputSchema),z.lazy(() => UserUncheckedCreateWithoutPlaylistsInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional()
}).strict();

export const UserUpdateToOneWithWhereWithoutPlaylistsInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutPlaylistsInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutPlaylistsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutPlaylistsInputSchema) ]),
}).strict();

export const UserUpdateWithoutPlaylistsInputSchema: z.ZodType<Prisma.UserUpdateWithoutPlaylistsInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  displayName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  passwordHash: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  role: z.union([ z.lazy(() => RoleSchema),z.lazy(() => EnumRoleFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  accessTokens: z.lazy(() => AccessTokenUpdateManyWithoutUserNestedInputSchema).optional()
}).strict();

export const UserUncheckedUpdateWithoutPlaylistsInputSchema: z.ZodType<Prisma.UserUncheckedUpdateWithoutPlaylistsInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  displayName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  passwordHash: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  role: z.union([ z.lazy(() => RoleSchema),z.lazy(() => EnumRoleFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  accessTokens: z.lazy(() => AccessTokenUncheckedUpdateManyWithoutUserNestedInputSchema).optional()
}).strict();

export const PlaylistSongUpsertWithWhereUniqueWithoutPlaylistInputSchema: z.ZodType<Prisma.PlaylistSongUpsertWithWhereUniqueWithoutPlaylistInput> = z.object({
  where: z.lazy(() => PlaylistSongWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => PlaylistSongUpdateWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUncheckedUpdateWithoutPlaylistInputSchema) ]),
  create: z.union([ z.lazy(() => PlaylistSongCreateWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUncheckedCreateWithoutPlaylistInputSchema) ]),
}).strict();

export const PlaylistSongUpdateWithWhereUniqueWithoutPlaylistInputSchema: z.ZodType<Prisma.PlaylistSongUpdateWithWhereUniqueWithoutPlaylistInput> = z.object({
  where: z.lazy(() => PlaylistSongWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => PlaylistSongUpdateWithoutPlaylistInputSchema),z.lazy(() => PlaylistSongUncheckedUpdateWithoutPlaylistInputSchema) ]),
}).strict();

export const PlaylistSongUpdateManyWithWhereWithoutPlaylistInputSchema: z.ZodType<Prisma.PlaylistSongUpdateManyWithWhereWithoutPlaylistInput> = z.object({
  where: z.lazy(() => PlaylistSongScalarWhereInputSchema),
  data: z.union([ z.lazy(() => PlaylistSongUpdateManyMutationInputSchema),z.lazy(() => PlaylistSongUncheckedUpdateManyWithoutPlaylistInputSchema) ]),
}).strict();

export const AccessTokenCreateWithoutUserInputSchema: z.ZodType<Prisma.AccessTokenCreateWithoutUserInput> = z.object({
  token: z.string(),
  createdAt: z.coerce.date().optional()
}).strict();

export const AccessTokenUncheckedCreateWithoutUserInputSchema: z.ZodType<Prisma.AccessTokenUncheckedCreateWithoutUserInput> = z.object({
  token: z.string(),
  createdAt: z.coerce.date().optional()
}).strict();

export const AccessTokenCreateOrConnectWithoutUserInputSchema: z.ZodType<Prisma.AccessTokenCreateOrConnectWithoutUserInput> = z.object({
  where: z.lazy(() => AccessTokenWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => AccessTokenCreateWithoutUserInputSchema),z.lazy(() => AccessTokenUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export const AccessTokenCreateManyUserInputEnvelopeSchema: z.ZodType<Prisma.AccessTokenCreateManyUserInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => AccessTokenCreateManyUserInputSchema),z.lazy(() => AccessTokenCreateManyUserInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const PlaylistCreateWithoutOwnerInputSchema: z.ZodType<Prisma.PlaylistCreateWithoutOwnerInput> = z.object({
  id: z.string().uuid().optional(),
  name: z.string(),
  description: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  songs: z.lazy(() => PlaylistSongCreateNestedManyWithoutPlaylistInputSchema).optional()
}).strict();

export const PlaylistUncheckedCreateWithoutOwnerInputSchema: z.ZodType<Prisma.PlaylistUncheckedCreateWithoutOwnerInput> = z.object({
  id: z.string().uuid().optional(),
  name: z.string(),
  description: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  songs: z.lazy(() => PlaylistSongUncheckedCreateNestedManyWithoutPlaylistInputSchema).optional()
}).strict();

export const PlaylistCreateOrConnectWithoutOwnerInputSchema: z.ZodType<Prisma.PlaylistCreateOrConnectWithoutOwnerInput> = z.object({
  where: z.lazy(() => PlaylistWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => PlaylistCreateWithoutOwnerInputSchema),z.lazy(() => PlaylistUncheckedCreateWithoutOwnerInputSchema) ]),
}).strict();

export const PlaylistCreateManyOwnerInputEnvelopeSchema: z.ZodType<Prisma.PlaylistCreateManyOwnerInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => PlaylistCreateManyOwnerInputSchema),z.lazy(() => PlaylistCreateManyOwnerInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const AccessTokenUpsertWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.AccessTokenUpsertWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => AccessTokenWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => AccessTokenUpdateWithoutUserInputSchema),z.lazy(() => AccessTokenUncheckedUpdateWithoutUserInputSchema) ]),
  create: z.union([ z.lazy(() => AccessTokenCreateWithoutUserInputSchema),z.lazy(() => AccessTokenUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export const AccessTokenUpdateWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.AccessTokenUpdateWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => AccessTokenWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => AccessTokenUpdateWithoutUserInputSchema),z.lazy(() => AccessTokenUncheckedUpdateWithoutUserInputSchema) ]),
}).strict();

export const AccessTokenUpdateManyWithWhereWithoutUserInputSchema: z.ZodType<Prisma.AccessTokenUpdateManyWithWhereWithoutUserInput> = z.object({
  where: z.lazy(() => AccessTokenScalarWhereInputSchema),
  data: z.union([ z.lazy(() => AccessTokenUpdateManyMutationInputSchema),z.lazy(() => AccessTokenUncheckedUpdateManyWithoutUserInputSchema) ]),
}).strict();

export const AccessTokenScalarWhereInputSchema: z.ZodType<Prisma.AccessTokenScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => AccessTokenScalarWhereInputSchema),z.lazy(() => AccessTokenScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AccessTokenScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AccessTokenScalarWhereInputSchema),z.lazy(() => AccessTokenScalarWhereInputSchema).array() ]).optional(),
  token: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  userId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const PlaylistUpsertWithWhereUniqueWithoutOwnerInputSchema: z.ZodType<Prisma.PlaylistUpsertWithWhereUniqueWithoutOwnerInput> = z.object({
  where: z.lazy(() => PlaylistWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => PlaylistUpdateWithoutOwnerInputSchema),z.lazy(() => PlaylistUncheckedUpdateWithoutOwnerInputSchema) ]),
  create: z.union([ z.lazy(() => PlaylistCreateWithoutOwnerInputSchema),z.lazy(() => PlaylistUncheckedCreateWithoutOwnerInputSchema) ]),
}).strict();

export const PlaylistUpdateWithWhereUniqueWithoutOwnerInputSchema: z.ZodType<Prisma.PlaylistUpdateWithWhereUniqueWithoutOwnerInput> = z.object({
  where: z.lazy(() => PlaylistWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => PlaylistUpdateWithoutOwnerInputSchema),z.lazy(() => PlaylistUncheckedUpdateWithoutOwnerInputSchema) ]),
}).strict();

export const PlaylistUpdateManyWithWhereWithoutOwnerInputSchema: z.ZodType<Prisma.PlaylistUpdateManyWithWhereWithoutOwnerInput> = z.object({
  where: z.lazy(() => PlaylistScalarWhereInputSchema),
  data: z.union([ z.lazy(() => PlaylistUpdateManyMutationInputSchema),z.lazy(() => PlaylistUncheckedUpdateManyWithoutOwnerInputSchema) ]),
}).strict();

export const PlaylistScalarWhereInputSchema: z.ZodType<Prisma.PlaylistScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => PlaylistScalarWhereInputSchema),z.lazy(() => PlaylistScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => PlaylistScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => PlaylistScalarWhereInputSchema),z.lazy(() => PlaylistScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  description: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  ownerId: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  createdAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updatedAt: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const UserCreateWithoutAccessTokensInputSchema: z.ZodType<Prisma.UserCreateWithoutAccessTokensInput> = z.object({
  id: z.string().uuid().optional(),
  userName: z.string(),
  displayName: z.string(),
  passwordHash: z.string(),
  role: z.lazy(() => RoleSchema),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  playlists: z.lazy(() => PlaylistCreateNestedManyWithoutOwnerInputSchema).optional()
}).strict();

export const UserUncheckedCreateWithoutAccessTokensInputSchema: z.ZodType<Prisma.UserUncheckedCreateWithoutAccessTokensInput> = z.object({
  id: z.string().uuid().optional(),
  userName: z.string(),
  displayName: z.string(),
  passwordHash: z.string(),
  role: z.lazy(() => RoleSchema),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  playlists: z.lazy(() => PlaylistUncheckedCreateNestedManyWithoutOwnerInputSchema).optional()
}).strict();

export const UserCreateOrConnectWithoutAccessTokensInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutAccessTokensInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutAccessTokensInputSchema),z.lazy(() => UserUncheckedCreateWithoutAccessTokensInputSchema) ]),
}).strict();

export const UserUpsertWithoutAccessTokensInputSchema: z.ZodType<Prisma.UserUpsertWithoutAccessTokensInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutAccessTokensInputSchema),z.lazy(() => UserUncheckedUpdateWithoutAccessTokensInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutAccessTokensInputSchema),z.lazy(() => UserUncheckedCreateWithoutAccessTokensInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional()
}).strict();

export const UserUpdateToOneWithWhereWithoutAccessTokensInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutAccessTokensInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutAccessTokensInputSchema),z.lazy(() => UserUncheckedUpdateWithoutAccessTokensInputSchema) ]),
}).strict();

export const UserUpdateWithoutAccessTokensInputSchema: z.ZodType<Prisma.UserUpdateWithoutAccessTokensInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  displayName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  passwordHash: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  role: z.union([ z.lazy(() => RoleSchema),z.lazy(() => EnumRoleFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  playlists: z.lazy(() => PlaylistUpdateManyWithoutOwnerNestedInputSchema).optional()
}).strict();

export const UserUncheckedUpdateWithoutAccessTokensInputSchema: z.ZodType<Prisma.UserUncheckedUpdateWithoutAccessTokensInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  displayName: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  passwordHash: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  role: z.union([ z.lazy(() => RoleSchema),z.lazy(() => EnumRoleFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  playlists: z.lazy(() => PlaylistUncheckedUpdateManyWithoutOwnerNestedInputSchema).optional()
}).strict();

export const MusicCacheCreateManyProviderInputSchema: z.ZodType<Prisma.MusicCacheCreateManyProviderInput> = z.object({
  providerToken: z.string(),
  path: z.string(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const SongCreateManyProviderInputSchema: z.ZodType<Prisma.SongCreateManyProviderInput> = z.object({
  id: z.string(),
  providerToken: z.string(),
  title: z.string(),
  length: z.number().int(),
  coverImagePath: z.string().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const MusicCacheUpdateWithoutProviderInputSchema: z.ZodType<Prisma.MusicCacheUpdateWithoutProviderInput> = z.object({
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  path: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const MusicCacheUncheckedUpdateWithoutProviderInputSchema: z.ZodType<Prisma.MusicCacheUncheckedUpdateWithoutProviderInput> = z.object({
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  path: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const MusicCacheUncheckedUpdateManyWithoutProviderInputSchema: z.ZodType<Prisma.MusicCacheUncheckedUpdateManyWithoutProviderInput> = z.object({
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  path: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const SongUpdateWithoutProviderInputSchema: z.ZodType<Prisma.SongUpdateWithoutProviderInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  artists: z.lazy(() => ArtistUpdateManyWithoutSongsNestedInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongUpdateManyWithoutSongNestedInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongUpdateOneWithoutSongNestedInputSchema).optional()
}).strict();

export const SongUncheckedUpdateWithoutProviderInputSchema: z.ZodType<Prisma.SongUncheckedUpdateWithoutProviderInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  artists: z.lazy(() => ArtistUncheckedUpdateManyWithoutSongsNestedInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongUncheckedUpdateManyWithoutSongNestedInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongUncheckedUpdateOneWithoutSongNestedInputSchema).optional()
}).strict();

export const SongUncheckedUpdateManyWithoutProviderInputSchema: z.ZodType<Prisma.SongUncheckedUpdateManyWithoutProviderInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const PlaylistSongCreateManySongInputSchema: z.ZodType<Prisma.PlaylistSongCreateManySongInput> = z.object({
  id: z.string().uuid().optional(),
  playlistId: z.string(),
  positionInPlaylist: z.number().int(),
  addedAt: z.coerce.date().optional()
}).strict();

export const ArtistUpdateWithoutSongsInputSchema: z.ZodType<Prisma.ArtistUpdateWithoutSongsInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  avatarPath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const ArtistUncheckedUpdateWithoutSongsInputSchema: z.ZodType<Prisma.ArtistUncheckedUpdateWithoutSongsInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  avatarPath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const ArtistUncheckedUpdateManyWithoutSongsInputSchema: z.ZodType<Prisma.ArtistUncheckedUpdateManyWithoutSongsInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  avatarPath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const PlaylistSongUpdateWithoutSongInputSchema: z.ZodType<Prisma.PlaylistSongUpdateWithoutSongInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInPlaylist: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  playlist: z.lazy(() => PlaylistUpdateOneRequiredWithoutSongsNestedInputSchema).optional()
}).strict();

export const PlaylistSongUncheckedUpdateWithoutSongInputSchema: z.ZodType<Prisma.PlaylistSongUncheckedUpdateWithoutSongInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  playlistId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInPlaylist: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const PlaylistSongUncheckedUpdateManyWithoutSongInputSchema: z.ZodType<Prisma.PlaylistSongUncheckedUpdateManyWithoutSongInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  playlistId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInPlaylist: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const SongUpdateWithoutArtistsInputSchema: z.ZodType<Prisma.SongUpdateWithoutArtistsInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  provider: z.lazy(() => MusicProviderUpdateOneRequiredWithoutSongsNestedInputSchema).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongUpdateManyWithoutSongNestedInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongUpdateOneWithoutSongNestedInputSchema).optional()
}).strict();

export const SongUncheckedUpdateWithoutArtistsInputSchema: z.ZodType<Prisma.SongUncheckedUpdateWithoutArtistsInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  asPlaylistSongs: z.lazy(() => PlaylistSongUncheckedUpdateManyWithoutSongNestedInputSchema).optional(),
  asAlbumSong: z.lazy(() => AlbumSongUncheckedUpdateOneWithoutSongNestedInputSchema).optional()
}).strict();

export const SongUncheckedUpdateManyWithoutArtistsInputSchema: z.ZodType<Prisma.SongUncheckedUpdateManyWithoutArtistsInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  length: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  coverImagePath: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AlbumSongCreateManyAlbumInputSchema: z.ZodType<Prisma.AlbumSongCreateManyAlbumInput> = z.object({
  id: z.string().uuid().optional(),
  songId: z.string(),
  positionInAlbum: z.number().int()
}).strict();

export const AlbumSongUpdateWithoutAlbumInputSchema: z.ZodType<Prisma.AlbumSongUpdateWithoutAlbumInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInAlbum: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  song: z.lazy(() => SongUpdateOneRequiredWithoutAsAlbumSongNestedInputSchema).optional()
}).strict();

export const AlbumSongUncheckedUpdateWithoutAlbumInputSchema: z.ZodType<Prisma.AlbumSongUncheckedUpdateWithoutAlbumInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  songId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInAlbum: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AlbumSongUncheckedUpdateManyWithoutAlbumInputSchema: z.ZodType<Prisma.AlbumSongUncheckedUpdateManyWithoutAlbumInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  songId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInAlbum: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const PlaylistSongCreateManyPlaylistInputSchema: z.ZodType<Prisma.PlaylistSongCreateManyPlaylistInput> = z.object({
  id: z.string().uuid().optional(),
  songId: z.string(),
  positionInPlaylist: z.number().int(),
  addedAt: z.coerce.date().optional()
}).strict();

export const PlaylistSongUpdateWithoutPlaylistInputSchema: z.ZodType<Prisma.PlaylistSongUpdateWithoutPlaylistInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInPlaylist: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  song: z.lazy(() => SongUpdateOneRequiredWithoutAsPlaylistSongsNestedInputSchema).optional()
}).strict();

export const PlaylistSongUncheckedUpdateWithoutPlaylistInputSchema: z.ZodType<Prisma.PlaylistSongUncheckedUpdateWithoutPlaylistInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  songId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInPlaylist: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const PlaylistSongUncheckedUpdateManyWithoutPlaylistInputSchema: z.ZodType<Prisma.PlaylistSongUncheckedUpdateManyWithoutPlaylistInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  songId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  positionInPlaylist: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  addedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AccessTokenCreateManyUserInputSchema: z.ZodType<Prisma.AccessTokenCreateManyUserInput> = z.object({
  token: z.string(),
  createdAt: z.coerce.date().optional()
}).strict();

export const PlaylistCreateManyOwnerInputSchema: z.ZodType<Prisma.PlaylistCreateManyOwnerInput> = z.object({
  id: z.string().uuid().optional(),
  name: z.string(),
  description: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional()
}).strict();

export const AccessTokenUpdateWithoutUserInputSchema: z.ZodType<Prisma.AccessTokenUpdateWithoutUserInput> = z.object({
  token: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AccessTokenUncheckedUpdateWithoutUserInputSchema: z.ZodType<Prisma.AccessTokenUncheckedUpdateWithoutUserInput> = z.object({
  token: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AccessTokenUncheckedUpdateManyWithoutUserInputSchema: z.ZodType<Prisma.AccessTokenUncheckedUpdateManyWithoutUserInput> = z.object({
  token: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const PlaylistUpdateWithoutOwnerInputSchema: z.ZodType<Prisma.PlaylistUpdateWithoutOwnerInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  description: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  songs: z.lazy(() => PlaylistSongUpdateManyWithoutPlaylistNestedInputSchema).optional()
}).strict();

export const PlaylistUncheckedUpdateWithoutOwnerInputSchema: z.ZodType<Prisma.PlaylistUncheckedUpdateWithoutOwnerInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  description: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  songs: z.lazy(() => PlaylistSongUncheckedUpdateManyWithoutPlaylistNestedInputSchema).optional()
}).strict();

export const PlaylistUncheckedUpdateManyWithoutOwnerInputSchema: z.ZodType<Prisma.PlaylistUncheckedUpdateManyWithoutOwnerInput> = z.object({
  id: z.union([ z.string().uuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  description: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

/////////////////////////////////////////
// ARGS
/////////////////////////////////////////

export const MusicProviderFindFirstArgsSchema: z.ZodType<Prisma.MusicProviderFindFirstArgs> = z.object({
  select: MusicProviderSelectSchema.optional(),
  include: MusicProviderIncludeSchema.optional(),
  where: MusicProviderWhereInputSchema.optional(),
  orderBy: z.union([ MusicProviderOrderByWithRelationInputSchema.array(),MusicProviderOrderByWithRelationInputSchema ]).optional(),
  cursor: MusicProviderWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ MusicProviderScalarFieldEnumSchema,MusicProviderScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const MusicProviderFindFirstOrThrowArgsSchema: z.ZodType<Prisma.MusicProviderFindFirstOrThrowArgs> = z.object({
  select: MusicProviderSelectSchema.optional(),
  include: MusicProviderIncludeSchema.optional(),
  where: MusicProviderWhereInputSchema.optional(),
  orderBy: z.union([ MusicProviderOrderByWithRelationInputSchema.array(),MusicProviderOrderByWithRelationInputSchema ]).optional(),
  cursor: MusicProviderWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ MusicProviderScalarFieldEnumSchema,MusicProviderScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const MusicProviderFindManyArgsSchema: z.ZodType<Prisma.MusicProviderFindManyArgs> = z.object({
  select: MusicProviderSelectSchema.optional(),
  include: MusicProviderIncludeSchema.optional(),
  where: MusicProviderWhereInputSchema.optional(),
  orderBy: z.union([ MusicProviderOrderByWithRelationInputSchema.array(),MusicProviderOrderByWithRelationInputSchema ]).optional(),
  cursor: MusicProviderWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ MusicProviderScalarFieldEnumSchema,MusicProviderScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const MusicProviderAggregateArgsSchema: z.ZodType<Prisma.MusicProviderAggregateArgs> = z.object({
  where: MusicProviderWhereInputSchema.optional(),
  orderBy: z.union([ MusicProviderOrderByWithRelationInputSchema.array(),MusicProviderOrderByWithRelationInputSchema ]).optional(),
  cursor: MusicProviderWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const MusicProviderGroupByArgsSchema: z.ZodType<Prisma.MusicProviderGroupByArgs> = z.object({
  where: MusicProviderWhereInputSchema.optional(),
  orderBy: z.union([ MusicProviderOrderByWithAggregationInputSchema.array(),MusicProviderOrderByWithAggregationInputSchema ]).optional(),
  by: MusicProviderScalarFieldEnumSchema.array(),
  having: MusicProviderScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const MusicProviderFindUniqueArgsSchema: z.ZodType<Prisma.MusicProviderFindUniqueArgs> = z.object({
  select: MusicProviderSelectSchema.optional(),
  include: MusicProviderIncludeSchema.optional(),
  where: MusicProviderWhereUniqueInputSchema,
}).strict() ;

export const MusicProviderFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.MusicProviderFindUniqueOrThrowArgs> = z.object({
  select: MusicProviderSelectSchema.optional(),
  include: MusicProviderIncludeSchema.optional(),
  where: MusicProviderWhereUniqueInputSchema,
}).strict() ;

export const MusicCacheFindFirstArgsSchema: z.ZodType<Prisma.MusicCacheFindFirstArgs> = z.object({
  select: MusicCacheSelectSchema.optional(),
  include: MusicCacheIncludeSchema.optional(),
  where: MusicCacheWhereInputSchema.optional(),
  orderBy: z.union([ MusicCacheOrderByWithRelationInputSchema.array(),MusicCacheOrderByWithRelationInputSchema ]).optional(),
  cursor: MusicCacheWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ MusicCacheScalarFieldEnumSchema,MusicCacheScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const MusicCacheFindFirstOrThrowArgsSchema: z.ZodType<Prisma.MusicCacheFindFirstOrThrowArgs> = z.object({
  select: MusicCacheSelectSchema.optional(),
  include: MusicCacheIncludeSchema.optional(),
  where: MusicCacheWhereInputSchema.optional(),
  orderBy: z.union([ MusicCacheOrderByWithRelationInputSchema.array(),MusicCacheOrderByWithRelationInputSchema ]).optional(),
  cursor: MusicCacheWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ MusicCacheScalarFieldEnumSchema,MusicCacheScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const MusicCacheFindManyArgsSchema: z.ZodType<Prisma.MusicCacheFindManyArgs> = z.object({
  select: MusicCacheSelectSchema.optional(),
  include: MusicCacheIncludeSchema.optional(),
  where: MusicCacheWhereInputSchema.optional(),
  orderBy: z.union([ MusicCacheOrderByWithRelationInputSchema.array(),MusicCacheOrderByWithRelationInputSchema ]).optional(),
  cursor: MusicCacheWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ MusicCacheScalarFieldEnumSchema,MusicCacheScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const MusicCacheAggregateArgsSchema: z.ZodType<Prisma.MusicCacheAggregateArgs> = z.object({
  where: MusicCacheWhereInputSchema.optional(),
  orderBy: z.union([ MusicCacheOrderByWithRelationInputSchema.array(),MusicCacheOrderByWithRelationInputSchema ]).optional(),
  cursor: MusicCacheWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const MusicCacheGroupByArgsSchema: z.ZodType<Prisma.MusicCacheGroupByArgs> = z.object({
  where: MusicCacheWhereInputSchema.optional(),
  orderBy: z.union([ MusicCacheOrderByWithAggregationInputSchema.array(),MusicCacheOrderByWithAggregationInputSchema ]).optional(),
  by: MusicCacheScalarFieldEnumSchema.array(),
  having: MusicCacheScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const MusicCacheFindUniqueArgsSchema: z.ZodType<Prisma.MusicCacheFindUniqueArgs> = z.object({
  select: MusicCacheSelectSchema.optional(),
  include: MusicCacheIncludeSchema.optional(),
  where: MusicCacheWhereUniqueInputSchema,
}).strict() ;

export const MusicCacheFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.MusicCacheFindUniqueOrThrowArgs> = z.object({
  select: MusicCacheSelectSchema.optional(),
  include: MusicCacheIncludeSchema.optional(),
  where: MusicCacheWhereUniqueInputSchema,
}).strict() ;

export const SongFindFirstArgsSchema: z.ZodType<Prisma.SongFindFirstArgs> = z.object({
  select: SongSelectSchema.optional(),
  include: SongIncludeSchema.optional(),
  where: SongWhereInputSchema.optional(),
  orderBy: z.union([ SongOrderByWithRelationInputSchema.array(),SongOrderByWithRelationInputSchema ]).optional(),
  cursor: SongWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ SongScalarFieldEnumSchema,SongScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const SongFindFirstOrThrowArgsSchema: z.ZodType<Prisma.SongFindFirstOrThrowArgs> = z.object({
  select: SongSelectSchema.optional(),
  include: SongIncludeSchema.optional(),
  where: SongWhereInputSchema.optional(),
  orderBy: z.union([ SongOrderByWithRelationInputSchema.array(),SongOrderByWithRelationInputSchema ]).optional(),
  cursor: SongWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ SongScalarFieldEnumSchema,SongScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const SongFindManyArgsSchema: z.ZodType<Prisma.SongFindManyArgs> = z.object({
  select: SongSelectSchema.optional(),
  include: SongIncludeSchema.optional(),
  where: SongWhereInputSchema.optional(),
  orderBy: z.union([ SongOrderByWithRelationInputSchema.array(),SongOrderByWithRelationInputSchema ]).optional(),
  cursor: SongWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ SongScalarFieldEnumSchema,SongScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const SongAggregateArgsSchema: z.ZodType<Prisma.SongAggregateArgs> = z.object({
  where: SongWhereInputSchema.optional(),
  orderBy: z.union([ SongOrderByWithRelationInputSchema.array(),SongOrderByWithRelationInputSchema ]).optional(),
  cursor: SongWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const SongGroupByArgsSchema: z.ZodType<Prisma.SongGroupByArgs> = z.object({
  where: SongWhereInputSchema.optional(),
  orderBy: z.union([ SongOrderByWithAggregationInputSchema.array(),SongOrderByWithAggregationInputSchema ]).optional(),
  by: SongScalarFieldEnumSchema.array(),
  having: SongScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const SongFindUniqueArgsSchema: z.ZodType<Prisma.SongFindUniqueArgs> = z.object({
  select: SongSelectSchema.optional(),
  include: SongIncludeSchema.optional(),
  where: SongWhereUniqueInputSchema,
}).strict() ;

export const SongFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.SongFindUniqueOrThrowArgs> = z.object({
  select: SongSelectSchema.optional(),
  include: SongIncludeSchema.optional(),
  where: SongWhereUniqueInputSchema,
}).strict() ;

export const ArtistFindFirstArgsSchema: z.ZodType<Prisma.ArtistFindFirstArgs> = z.object({
  select: ArtistSelectSchema.optional(),
  include: ArtistIncludeSchema.optional(),
  where: ArtistWhereInputSchema.optional(),
  orderBy: z.union([ ArtistOrderByWithRelationInputSchema.array(),ArtistOrderByWithRelationInputSchema ]).optional(),
  cursor: ArtistWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ ArtistScalarFieldEnumSchema,ArtistScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const ArtistFindFirstOrThrowArgsSchema: z.ZodType<Prisma.ArtistFindFirstOrThrowArgs> = z.object({
  select: ArtistSelectSchema.optional(),
  include: ArtistIncludeSchema.optional(),
  where: ArtistWhereInputSchema.optional(),
  orderBy: z.union([ ArtistOrderByWithRelationInputSchema.array(),ArtistOrderByWithRelationInputSchema ]).optional(),
  cursor: ArtistWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ ArtistScalarFieldEnumSchema,ArtistScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const ArtistFindManyArgsSchema: z.ZodType<Prisma.ArtistFindManyArgs> = z.object({
  select: ArtistSelectSchema.optional(),
  include: ArtistIncludeSchema.optional(),
  where: ArtistWhereInputSchema.optional(),
  orderBy: z.union([ ArtistOrderByWithRelationInputSchema.array(),ArtistOrderByWithRelationInputSchema ]).optional(),
  cursor: ArtistWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ ArtistScalarFieldEnumSchema,ArtistScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const ArtistAggregateArgsSchema: z.ZodType<Prisma.ArtistAggregateArgs> = z.object({
  where: ArtistWhereInputSchema.optional(),
  orderBy: z.union([ ArtistOrderByWithRelationInputSchema.array(),ArtistOrderByWithRelationInputSchema ]).optional(),
  cursor: ArtistWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const ArtistGroupByArgsSchema: z.ZodType<Prisma.ArtistGroupByArgs> = z.object({
  where: ArtistWhereInputSchema.optional(),
  orderBy: z.union([ ArtistOrderByWithAggregationInputSchema.array(),ArtistOrderByWithAggregationInputSchema ]).optional(),
  by: ArtistScalarFieldEnumSchema.array(),
  having: ArtistScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const ArtistFindUniqueArgsSchema: z.ZodType<Prisma.ArtistFindUniqueArgs> = z.object({
  select: ArtistSelectSchema.optional(),
  include: ArtistIncludeSchema.optional(),
  where: ArtistWhereUniqueInputSchema,
}).strict() ;

export const ArtistFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.ArtistFindUniqueOrThrowArgs> = z.object({
  select: ArtistSelectSchema.optional(),
  include: ArtistIncludeSchema.optional(),
  where: ArtistWhereUniqueInputSchema,
}).strict() ;

export const AlbumFindFirstArgsSchema: z.ZodType<Prisma.AlbumFindFirstArgs> = z.object({
  select: AlbumSelectSchema.optional(),
  include: AlbumIncludeSchema.optional(),
  where: AlbumWhereInputSchema.optional(),
  orderBy: z.union([ AlbumOrderByWithRelationInputSchema.array(),AlbumOrderByWithRelationInputSchema ]).optional(),
  cursor: AlbumWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AlbumScalarFieldEnumSchema,AlbumScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AlbumFindFirstOrThrowArgsSchema: z.ZodType<Prisma.AlbumFindFirstOrThrowArgs> = z.object({
  select: AlbumSelectSchema.optional(),
  include: AlbumIncludeSchema.optional(),
  where: AlbumWhereInputSchema.optional(),
  orderBy: z.union([ AlbumOrderByWithRelationInputSchema.array(),AlbumOrderByWithRelationInputSchema ]).optional(),
  cursor: AlbumWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AlbumScalarFieldEnumSchema,AlbumScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AlbumFindManyArgsSchema: z.ZodType<Prisma.AlbumFindManyArgs> = z.object({
  select: AlbumSelectSchema.optional(),
  include: AlbumIncludeSchema.optional(),
  where: AlbumWhereInputSchema.optional(),
  orderBy: z.union([ AlbumOrderByWithRelationInputSchema.array(),AlbumOrderByWithRelationInputSchema ]).optional(),
  cursor: AlbumWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AlbumScalarFieldEnumSchema,AlbumScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AlbumAggregateArgsSchema: z.ZodType<Prisma.AlbumAggregateArgs> = z.object({
  where: AlbumWhereInputSchema.optional(),
  orderBy: z.union([ AlbumOrderByWithRelationInputSchema.array(),AlbumOrderByWithRelationInputSchema ]).optional(),
  cursor: AlbumWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const AlbumGroupByArgsSchema: z.ZodType<Prisma.AlbumGroupByArgs> = z.object({
  where: AlbumWhereInputSchema.optional(),
  orderBy: z.union([ AlbumOrderByWithAggregationInputSchema.array(),AlbumOrderByWithAggregationInputSchema ]).optional(),
  by: AlbumScalarFieldEnumSchema.array(),
  having: AlbumScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const AlbumFindUniqueArgsSchema: z.ZodType<Prisma.AlbumFindUniqueArgs> = z.object({
  select: AlbumSelectSchema.optional(),
  include: AlbumIncludeSchema.optional(),
  where: AlbumWhereUniqueInputSchema,
}).strict() ;

export const AlbumFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.AlbumFindUniqueOrThrowArgs> = z.object({
  select: AlbumSelectSchema.optional(),
  include: AlbumIncludeSchema.optional(),
  where: AlbumWhereUniqueInputSchema,
}).strict() ;

export const AlbumSongFindFirstArgsSchema: z.ZodType<Prisma.AlbumSongFindFirstArgs> = z.object({
  select: AlbumSongSelectSchema.optional(),
  include: AlbumSongIncludeSchema.optional(),
  where: AlbumSongWhereInputSchema.optional(),
  orderBy: z.union([ AlbumSongOrderByWithRelationInputSchema.array(),AlbumSongOrderByWithRelationInputSchema ]).optional(),
  cursor: AlbumSongWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AlbumSongScalarFieldEnumSchema,AlbumSongScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AlbumSongFindFirstOrThrowArgsSchema: z.ZodType<Prisma.AlbumSongFindFirstOrThrowArgs> = z.object({
  select: AlbumSongSelectSchema.optional(),
  include: AlbumSongIncludeSchema.optional(),
  where: AlbumSongWhereInputSchema.optional(),
  orderBy: z.union([ AlbumSongOrderByWithRelationInputSchema.array(),AlbumSongOrderByWithRelationInputSchema ]).optional(),
  cursor: AlbumSongWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AlbumSongScalarFieldEnumSchema,AlbumSongScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AlbumSongFindManyArgsSchema: z.ZodType<Prisma.AlbumSongFindManyArgs> = z.object({
  select: AlbumSongSelectSchema.optional(),
  include: AlbumSongIncludeSchema.optional(),
  where: AlbumSongWhereInputSchema.optional(),
  orderBy: z.union([ AlbumSongOrderByWithRelationInputSchema.array(),AlbumSongOrderByWithRelationInputSchema ]).optional(),
  cursor: AlbumSongWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AlbumSongScalarFieldEnumSchema,AlbumSongScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AlbumSongAggregateArgsSchema: z.ZodType<Prisma.AlbumSongAggregateArgs> = z.object({
  where: AlbumSongWhereInputSchema.optional(),
  orderBy: z.union([ AlbumSongOrderByWithRelationInputSchema.array(),AlbumSongOrderByWithRelationInputSchema ]).optional(),
  cursor: AlbumSongWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const AlbumSongGroupByArgsSchema: z.ZodType<Prisma.AlbumSongGroupByArgs> = z.object({
  where: AlbumSongWhereInputSchema.optional(),
  orderBy: z.union([ AlbumSongOrderByWithAggregationInputSchema.array(),AlbumSongOrderByWithAggregationInputSchema ]).optional(),
  by: AlbumSongScalarFieldEnumSchema.array(),
  having: AlbumSongScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const AlbumSongFindUniqueArgsSchema: z.ZodType<Prisma.AlbumSongFindUniqueArgs> = z.object({
  select: AlbumSongSelectSchema.optional(),
  include: AlbumSongIncludeSchema.optional(),
  where: AlbumSongWhereUniqueInputSchema,
}).strict() ;

export const AlbumSongFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.AlbumSongFindUniqueOrThrowArgs> = z.object({
  select: AlbumSongSelectSchema.optional(),
  include: AlbumSongIncludeSchema.optional(),
  where: AlbumSongWhereUniqueInputSchema,
}).strict() ;

export const PlaylistSongFindFirstArgsSchema: z.ZodType<Prisma.PlaylistSongFindFirstArgs> = z.object({
  select: PlaylistSongSelectSchema.optional(),
  include: PlaylistSongIncludeSchema.optional(),
  where: PlaylistSongWhereInputSchema.optional(),
  orderBy: z.union([ PlaylistSongOrderByWithRelationInputSchema.array(),PlaylistSongOrderByWithRelationInputSchema ]).optional(),
  cursor: PlaylistSongWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ PlaylistSongScalarFieldEnumSchema,PlaylistSongScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const PlaylistSongFindFirstOrThrowArgsSchema: z.ZodType<Prisma.PlaylistSongFindFirstOrThrowArgs> = z.object({
  select: PlaylistSongSelectSchema.optional(),
  include: PlaylistSongIncludeSchema.optional(),
  where: PlaylistSongWhereInputSchema.optional(),
  orderBy: z.union([ PlaylistSongOrderByWithRelationInputSchema.array(),PlaylistSongOrderByWithRelationInputSchema ]).optional(),
  cursor: PlaylistSongWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ PlaylistSongScalarFieldEnumSchema,PlaylistSongScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const PlaylistSongFindManyArgsSchema: z.ZodType<Prisma.PlaylistSongFindManyArgs> = z.object({
  select: PlaylistSongSelectSchema.optional(),
  include: PlaylistSongIncludeSchema.optional(),
  where: PlaylistSongWhereInputSchema.optional(),
  orderBy: z.union([ PlaylistSongOrderByWithRelationInputSchema.array(),PlaylistSongOrderByWithRelationInputSchema ]).optional(),
  cursor: PlaylistSongWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ PlaylistSongScalarFieldEnumSchema,PlaylistSongScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const PlaylistSongAggregateArgsSchema: z.ZodType<Prisma.PlaylistSongAggregateArgs> = z.object({
  where: PlaylistSongWhereInputSchema.optional(),
  orderBy: z.union([ PlaylistSongOrderByWithRelationInputSchema.array(),PlaylistSongOrderByWithRelationInputSchema ]).optional(),
  cursor: PlaylistSongWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const PlaylistSongGroupByArgsSchema: z.ZodType<Prisma.PlaylistSongGroupByArgs> = z.object({
  where: PlaylistSongWhereInputSchema.optional(),
  orderBy: z.union([ PlaylistSongOrderByWithAggregationInputSchema.array(),PlaylistSongOrderByWithAggregationInputSchema ]).optional(),
  by: PlaylistSongScalarFieldEnumSchema.array(),
  having: PlaylistSongScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const PlaylistSongFindUniqueArgsSchema: z.ZodType<Prisma.PlaylistSongFindUniqueArgs> = z.object({
  select: PlaylistSongSelectSchema.optional(),
  include: PlaylistSongIncludeSchema.optional(),
  where: PlaylistSongWhereUniqueInputSchema,
}).strict() ;

export const PlaylistSongFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.PlaylistSongFindUniqueOrThrowArgs> = z.object({
  select: PlaylistSongSelectSchema.optional(),
  include: PlaylistSongIncludeSchema.optional(),
  where: PlaylistSongWhereUniqueInputSchema,
}).strict() ;

export const PlaylistFindFirstArgsSchema: z.ZodType<Prisma.PlaylistFindFirstArgs> = z.object({
  select: PlaylistSelectSchema.optional(),
  include: PlaylistIncludeSchema.optional(),
  where: PlaylistWhereInputSchema.optional(),
  orderBy: z.union([ PlaylistOrderByWithRelationInputSchema.array(),PlaylistOrderByWithRelationInputSchema ]).optional(),
  cursor: PlaylistWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ PlaylistScalarFieldEnumSchema,PlaylistScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const PlaylistFindFirstOrThrowArgsSchema: z.ZodType<Prisma.PlaylistFindFirstOrThrowArgs> = z.object({
  select: PlaylistSelectSchema.optional(),
  include: PlaylistIncludeSchema.optional(),
  where: PlaylistWhereInputSchema.optional(),
  orderBy: z.union([ PlaylistOrderByWithRelationInputSchema.array(),PlaylistOrderByWithRelationInputSchema ]).optional(),
  cursor: PlaylistWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ PlaylistScalarFieldEnumSchema,PlaylistScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const PlaylistFindManyArgsSchema: z.ZodType<Prisma.PlaylistFindManyArgs> = z.object({
  select: PlaylistSelectSchema.optional(),
  include: PlaylistIncludeSchema.optional(),
  where: PlaylistWhereInputSchema.optional(),
  orderBy: z.union([ PlaylistOrderByWithRelationInputSchema.array(),PlaylistOrderByWithRelationInputSchema ]).optional(),
  cursor: PlaylistWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ PlaylistScalarFieldEnumSchema,PlaylistScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const PlaylistAggregateArgsSchema: z.ZodType<Prisma.PlaylistAggregateArgs> = z.object({
  where: PlaylistWhereInputSchema.optional(),
  orderBy: z.union([ PlaylistOrderByWithRelationInputSchema.array(),PlaylistOrderByWithRelationInputSchema ]).optional(),
  cursor: PlaylistWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const PlaylistGroupByArgsSchema: z.ZodType<Prisma.PlaylistGroupByArgs> = z.object({
  where: PlaylistWhereInputSchema.optional(),
  orderBy: z.union([ PlaylistOrderByWithAggregationInputSchema.array(),PlaylistOrderByWithAggregationInputSchema ]).optional(),
  by: PlaylistScalarFieldEnumSchema.array(),
  having: PlaylistScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const PlaylistFindUniqueArgsSchema: z.ZodType<Prisma.PlaylistFindUniqueArgs> = z.object({
  select: PlaylistSelectSchema.optional(),
  include: PlaylistIncludeSchema.optional(),
  where: PlaylistWhereUniqueInputSchema,
}).strict() ;

export const PlaylistFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.PlaylistFindUniqueOrThrowArgs> = z.object({
  select: PlaylistSelectSchema.optional(),
  include: PlaylistIncludeSchema.optional(),
  where: PlaylistWhereUniqueInputSchema,
}).strict() ;

export const UserFindFirstArgsSchema: z.ZodType<Prisma.UserFindFirstArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereInputSchema.optional(),
  orderBy: z.union([ UserOrderByWithRelationInputSchema.array(),UserOrderByWithRelationInputSchema ]).optional(),
  cursor: UserWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ UserScalarFieldEnumSchema,UserScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const UserFindFirstOrThrowArgsSchema: z.ZodType<Prisma.UserFindFirstOrThrowArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereInputSchema.optional(),
  orderBy: z.union([ UserOrderByWithRelationInputSchema.array(),UserOrderByWithRelationInputSchema ]).optional(),
  cursor: UserWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ UserScalarFieldEnumSchema,UserScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const UserFindManyArgsSchema: z.ZodType<Prisma.UserFindManyArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereInputSchema.optional(),
  orderBy: z.union([ UserOrderByWithRelationInputSchema.array(),UserOrderByWithRelationInputSchema ]).optional(),
  cursor: UserWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ UserScalarFieldEnumSchema,UserScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const UserAggregateArgsSchema: z.ZodType<Prisma.UserAggregateArgs> = z.object({
  where: UserWhereInputSchema.optional(),
  orderBy: z.union([ UserOrderByWithRelationInputSchema.array(),UserOrderByWithRelationInputSchema ]).optional(),
  cursor: UserWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const UserGroupByArgsSchema: z.ZodType<Prisma.UserGroupByArgs> = z.object({
  where: UserWhereInputSchema.optional(),
  orderBy: z.union([ UserOrderByWithAggregationInputSchema.array(),UserOrderByWithAggregationInputSchema ]).optional(),
  by: UserScalarFieldEnumSchema.array(),
  having: UserScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const UserFindUniqueArgsSchema: z.ZodType<Prisma.UserFindUniqueArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereUniqueInputSchema,
}).strict() ;

export const UserFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.UserFindUniqueOrThrowArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereUniqueInputSchema,
}).strict() ;

export const AccessTokenFindFirstArgsSchema: z.ZodType<Prisma.AccessTokenFindFirstArgs> = z.object({
  select: AccessTokenSelectSchema.optional(),
  include: AccessTokenIncludeSchema.optional(),
  where: AccessTokenWhereInputSchema.optional(),
  orderBy: z.union([ AccessTokenOrderByWithRelationInputSchema.array(),AccessTokenOrderByWithRelationInputSchema ]).optional(),
  cursor: AccessTokenWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AccessTokenScalarFieldEnumSchema,AccessTokenScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AccessTokenFindFirstOrThrowArgsSchema: z.ZodType<Prisma.AccessTokenFindFirstOrThrowArgs> = z.object({
  select: AccessTokenSelectSchema.optional(),
  include: AccessTokenIncludeSchema.optional(),
  where: AccessTokenWhereInputSchema.optional(),
  orderBy: z.union([ AccessTokenOrderByWithRelationInputSchema.array(),AccessTokenOrderByWithRelationInputSchema ]).optional(),
  cursor: AccessTokenWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AccessTokenScalarFieldEnumSchema,AccessTokenScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AccessTokenFindManyArgsSchema: z.ZodType<Prisma.AccessTokenFindManyArgs> = z.object({
  select: AccessTokenSelectSchema.optional(),
  include: AccessTokenIncludeSchema.optional(),
  where: AccessTokenWhereInputSchema.optional(),
  orderBy: z.union([ AccessTokenOrderByWithRelationInputSchema.array(),AccessTokenOrderByWithRelationInputSchema ]).optional(),
  cursor: AccessTokenWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AccessTokenScalarFieldEnumSchema,AccessTokenScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AccessTokenAggregateArgsSchema: z.ZodType<Prisma.AccessTokenAggregateArgs> = z.object({
  where: AccessTokenWhereInputSchema.optional(),
  orderBy: z.union([ AccessTokenOrderByWithRelationInputSchema.array(),AccessTokenOrderByWithRelationInputSchema ]).optional(),
  cursor: AccessTokenWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const AccessTokenGroupByArgsSchema: z.ZodType<Prisma.AccessTokenGroupByArgs> = z.object({
  where: AccessTokenWhereInputSchema.optional(),
  orderBy: z.union([ AccessTokenOrderByWithAggregationInputSchema.array(),AccessTokenOrderByWithAggregationInputSchema ]).optional(),
  by: AccessTokenScalarFieldEnumSchema.array(),
  having: AccessTokenScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const AccessTokenFindUniqueArgsSchema: z.ZodType<Prisma.AccessTokenFindUniqueArgs> = z.object({
  select: AccessTokenSelectSchema.optional(),
  include: AccessTokenIncludeSchema.optional(),
  where: AccessTokenWhereUniqueInputSchema,
}).strict() ;

export const AccessTokenFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.AccessTokenFindUniqueOrThrowArgs> = z.object({
  select: AccessTokenSelectSchema.optional(),
  include: AccessTokenIncludeSchema.optional(),
  where: AccessTokenWhereUniqueInputSchema,
}).strict() ;

export const MusicProviderCreateArgsSchema: z.ZodType<Prisma.MusicProviderCreateArgs> = z.object({
  select: MusicProviderSelectSchema.optional(),
  include: MusicProviderIncludeSchema.optional(),
  data: z.union([ MusicProviderCreateInputSchema,MusicProviderUncheckedCreateInputSchema ]),
}).strict() ;

export const MusicProviderUpsertArgsSchema: z.ZodType<Prisma.MusicProviderUpsertArgs> = z.object({
  select: MusicProviderSelectSchema.optional(),
  include: MusicProviderIncludeSchema.optional(),
  where: MusicProviderWhereUniqueInputSchema,
  create: z.union([ MusicProviderCreateInputSchema,MusicProviderUncheckedCreateInputSchema ]),
  update: z.union([ MusicProviderUpdateInputSchema,MusicProviderUncheckedUpdateInputSchema ]),
}).strict() ;

export const MusicProviderCreateManyArgsSchema: z.ZodType<Prisma.MusicProviderCreateManyArgs> = z.object({
  data: z.union([ MusicProviderCreateManyInputSchema,MusicProviderCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const MusicProviderCreateManyAndReturnArgsSchema: z.ZodType<Prisma.MusicProviderCreateManyAndReturnArgs> = z.object({
  data: z.union([ MusicProviderCreateManyInputSchema,MusicProviderCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const MusicProviderDeleteArgsSchema: z.ZodType<Prisma.MusicProviderDeleteArgs> = z.object({
  select: MusicProviderSelectSchema.optional(),
  include: MusicProviderIncludeSchema.optional(),
  where: MusicProviderWhereUniqueInputSchema,
}).strict() ;

export const MusicProviderUpdateArgsSchema: z.ZodType<Prisma.MusicProviderUpdateArgs> = z.object({
  select: MusicProviderSelectSchema.optional(),
  include: MusicProviderIncludeSchema.optional(),
  data: z.union([ MusicProviderUpdateInputSchema,MusicProviderUncheckedUpdateInputSchema ]),
  where: MusicProviderWhereUniqueInputSchema,
}).strict() ;

export const MusicProviderUpdateManyArgsSchema: z.ZodType<Prisma.MusicProviderUpdateManyArgs> = z.object({
  data: z.union([ MusicProviderUpdateManyMutationInputSchema,MusicProviderUncheckedUpdateManyInputSchema ]),
  where: MusicProviderWhereInputSchema.optional(),
}).strict() ;

export const MusicProviderDeleteManyArgsSchema: z.ZodType<Prisma.MusicProviderDeleteManyArgs> = z.object({
  where: MusicProviderWhereInputSchema.optional(),
}).strict() ;

export const MusicCacheCreateArgsSchema: z.ZodType<Prisma.MusicCacheCreateArgs> = z.object({
  select: MusicCacheSelectSchema.optional(),
  include: MusicCacheIncludeSchema.optional(),
  data: z.union([ MusicCacheCreateInputSchema,MusicCacheUncheckedCreateInputSchema ]),
}).strict() ;

export const MusicCacheUpsertArgsSchema: z.ZodType<Prisma.MusicCacheUpsertArgs> = z.object({
  select: MusicCacheSelectSchema.optional(),
  include: MusicCacheIncludeSchema.optional(),
  where: MusicCacheWhereUniqueInputSchema,
  create: z.union([ MusicCacheCreateInputSchema,MusicCacheUncheckedCreateInputSchema ]),
  update: z.union([ MusicCacheUpdateInputSchema,MusicCacheUncheckedUpdateInputSchema ]),
}).strict() ;

export const MusicCacheCreateManyArgsSchema: z.ZodType<Prisma.MusicCacheCreateManyArgs> = z.object({
  data: z.union([ MusicCacheCreateManyInputSchema,MusicCacheCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const MusicCacheCreateManyAndReturnArgsSchema: z.ZodType<Prisma.MusicCacheCreateManyAndReturnArgs> = z.object({
  data: z.union([ MusicCacheCreateManyInputSchema,MusicCacheCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const MusicCacheDeleteArgsSchema: z.ZodType<Prisma.MusicCacheDeleteArgs> = z.object({
  select: MusicCacheSelectSchema.optional(),
  include: MusicCacheIncludeSchema.optional(),
  where: MusicCacheWhereUniqueInputSchema,
}).strict() ;

export const MusicCacheUpdateArgsSchema: z.ZodType<Prisma.MusicCacheUpdateArgs> = z.object({
  select: MusicCacheSelectSchema.optional(),
  include: MusicCacheIncludeSchema.optional(),
  data: z.union([ MusicCacheUpdateInputSchema,MusicCacheUncheckedUpdateInputSchema ]),
  where: MusicCacheWhereUniqueInputSchema,
}).strict() ;

export const MusicCacheUpdateManyArgsSchema: z.ZodType<Prisma.MusicCacheUpdateManyArgs> = z.object({
  data: z.union([ MusicCacheUpdateManyMutationInputSchema,MusicCacheUncheckedUpdateManyInputSchema ]),
  where: MusicCacheWhereInputSchema.optional(),
}).strict() ;

export const MusicCacheDeleteManyArgsSchema: z.ZodType<Prisma.MusicCacheDeleteManyArgs> = z.object({
  where: MusicCacheWhereInputSchema.optional(),
}).strict() ;

export const SongCreateArgsSchema: z.ZodType<Prisma.SongCreateArgs> = z.object({
  select: SongSelectSchema.optional(),
  include: SongIncludeSchema.optional(),
  data: z.union([ SongCreateInputSchema,SongUncheckedCreateInputSchema ]),
}).strict() ;

export const SongUpsertArgsSchema: z.ZodType<Prisma.SongUpsertArgs> = z.object({
  select: SongSelectSchema.optional(),
  include: SongIncludeSchema.optional(),
  where: SongWhereUniqueInputSchema,
  create: z.union([ SongCreateInputSchema,SongUncheckedCreateInputSchema ]),
  update: z.union([ SongUpdateInputSchema,SongUncheckedUpdateInputSchema ]),
}).strict() ;

export const SongCreateManyArgsSchema: z.ZodType<Prisma.SongCreateManyArgs> = z.object({
  data: z.union([ SongCreateManyInputSchema,SongCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const SongCreateManyAndReturnArgsSchema: z.ZodType<Prisma.SongCreateManyAndReturnArgs> = z.object({
  data: z.union([ SongCreateManyInputSchema,SongCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const SongDeleteArgsSchema: z.ZodType<Prisma.SongDeleteArgs> = z.object({
  select: SongSelectSchema.optional(),
  include: SongIncludeSchema.optional(),
  where: SongWhereUniqueInputSchema,
}).strict() ;

export const SongUpdateArgsSchema: z.ZodType<Prisma.SongUpdateArgs> = z.object({
  select: SongSelectSchema.optional(),
  include: SongIncludeSchema.optional(),
  data: z.union([ SongUpdateInputSchema,SongUncheckedUpdateInputSchema ]),
  where: SongWhereUniqueInputSchema,
}).strict() ;

export const SongUpdateManyArgsSchema: z.ZodType<Prisma.SongUpdateManyArgs> = z.object({
  data: z.union([ SongUpdateManyMutationInputSchema,SongUncheckedUpdateManyInputSchema ]),
  where: SongWhereInputSchema.optional(),
}).strict() ;

export const SongDeleteManyArgsSchema: z.ZodType<Prisma.SongDeleteManyArgs> = z.object({
  where: SongWhereInputSchema.optional(),
}).strict() ;

export const ArtistCreateArgsSchema: z.ZodType<Prisma.ArtistCreateArgs> = z.object({
  select: ArtistSelectSchema.optional(),
  include: ArtistIncludeSchema.optional(),
  data: z.union([ ArtistCreateInputSchema,ArtistUncheckedCreateInputSchema ]),
}).strict() ;

export const ArtistUpsertArgsSchema: z.ZodType<Prisma.ArtistUpsertArgs> = z.object({
  select: ArtistSelectSchema.optional(),
  include: ArtistIncludeSchema.optional(),
  where: ArtistWhereUniqueInputSchema,
  create: z.union([ ArtistCreateInputSchema,ArtistUncheckedCreateInputSchema ]),
  update: z.union([ ArtistUpdateInputSchema,ArtistUncheckedUpdateInputSchema ]),
}).strict() ;

export const ArtistCreateManyArgsSchema: z.ZodType<Prisma.ArtistCreateManyArgs> = z.object({
  data: z.union([ ArtistCreateManyInputSchema,ArtistCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const ArtistCreateManyAndReturnArgsSchema: z.ZodType<Prisma.ArtistCreateManyAndReturnArgs> = z.object({
  data: z.union([ ArtistCreateManyInputSchema,ArtistCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const ArtistDeleteArgsSchema: z.ZodType<Prisma.ArtistDeleteArgs> = z.object({
  select: ArtistSelectSchema.optional(),
  include: ArtistIncludeSchema.optional(),
  where: ArtistWhereUniqueInputSchema,
}).strict() ;

export const ArtistUpdateArgsSchema: z.ZodType<Prisma.ArtistUpdateArgs> = z.object({
  select: ArtistSelectSchema.optional(),
  include: ArtistIncludeSchema.optional(),
  data: z.union([ ArtistUpdateInputSchema,ArtistUncheckedUpdateInputSchema ]),
  where: ArtistWhereUniqueInputSchema,
}).strict() ;

export const ArtistUpdateManyArgsSchema: z.ZodType<Prisma.ArtistUpdateManyArgs> = z.object({
  data: z.union([ ArtistUpdateManyMutationInputSchema,ArtistUncheckedUpdateManyInputSchema ]),
  where: ArtistWhereInputSchema.optional(),
}).strict() ;

export const ArtistDeleteManyArgsSchema: z.ZodType<Prisma.ArtistDeleteManyArgs> = z.object({
  where: ArtistWhereInputSchema.optional(),
}).strict() ;

export const AlbumCreateArgsSchema: z.ZodType<Prisma.AlbumCreateArgs> = z.object({
  select: AlbumSelectSchema.optional(),
  include: AlbumIncludeSchema.optional(),
  data: z.union([ AlbumCreateInputSchema,AlbumUncheckedCreateInputSchema ]),
}).strict() ;

export const AlbumUpsertArgsSchema: z.ZodType<Prisma.AlbumUpsertArgs> = z.object({
  select: AlbumSelectSchema.optional(),
  include: AlbumIncludeSchema.optional(),
  where: AlbumWhereUniqueInputSchema,
  create: z.union([ AlbumCreateInputSchema,AlbumUncheckedCreateInputSchema ]),
  update: z.union([ AlbumUpdateInputSchema,AlbumUncheckedUpdateInputSchema ]),
}).strict() ;

export const AlbumCreateManyArgsSchema: z.ZodType<Prisma.AlbumCreateManyArgs> = z.object({
  data: z.union([ AlbumCreateManyInputSchema,AlbumCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const AlbumCreateManyAndReturnArgsSchema: z.ZodType<Prisma.AlbumCreateManyAndReturnArgs> = z.object({
  data: z.union([ AlbumCreateManyInputSchema,AlbumCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const AlbumDeleteArgsSchema: z.ZodType<Prisma.AlbumDeleteArgs> = z.object({
  select: AlbumSelectSchema.optional(),
  include: AlbumIncludeSchema.optional(),
  where: AlbumWhereUniqueInputSchema,
}).strict() ;

export const AlbumUpdateArgsSchema: z.ZodType<Prisma.AlbumUpdateArgs> = z.object({
  select: AlbumSelectSchema.optional(),
  include: AlbumIncludeSchema.optional(),
  data: z.union([ AlbumUpdateInputSchema,AlbumUncheckedUpdateInputSchema ]),
  where: AlbumWhereUniqueInputSchema,
}).strict() ;

export const AlbumUpdateManyArgsSchema: z.ZodType<Prisma.AlbumUpdateManyArgs> = z.object({
  data: z.union([ AlbumUpdateManyMutationInputSchema,AlbumUncheckedUpdateManyInputSchema ]),
  where: AlbumWhereInputSchema.optional(),
}).strict() ;

export const AlbumDeleteManyArgsSchema: z.ZodType<Prisma.AlbumDeleteManyArgs> = z.object({
  where: AlbumWhereInputSchema.optional(),
}).strict() ;

export const AlbumSongCreateArgsSchema: z.ZodType<Prisma.AlbumSongCreateArgs> = z.object({
  select: AlbumSongSelectSchema.optional(),
  include: AlbumSongIncludeSchema.optional(),
  data: z.union([ AlbumSongCreateInputSchema,AlbumSongUncheckedCreateInputSchema ]),
}).strict() ;

export const AlbumSongUpsertArgsSchema: z.ZodType<Prisma.AlbumSongUpsertArgs> = z.object({
  select: AlbumSongSelectSchema.optional(),
  include: AlbumSongIncludeSchema.optional(),
  where: AlbumSongWhereUniqueInputSchema,
  create: z.union([ AlbumSongCreateInputSchema,AlbumSongUncheckedCreateInputSchema ]),
  update: z.union([ AlbumSongUpdateInputSchema,AlbumSongUncheckedUpdateInputSchema ]),
}).strict() ;

export const AlbumSongCreateManyArgsSchema: z.ZodType<Prisma.AlbumSongCreateManyArgs> = z.object({
  data: z.union([ AlbumSongCreateManyInputSchema,AlbumSongCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const AlbumSongCreateManyAndReturnArgsSchema: z.ZodType<Prisma.AlbumSongCreateManyAndReturnArgs> = z.object({
  data: z.union([ AlbumSongCreateManyInputSchema,AlbumSongCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const AlbumSongDeleteArgsSchema: z.ZodType<Prisma.AlbumSongDeleteArgs> = z.object({
  select: AlbumSongSelectSchema.optional(),
  include: AlbumSongIncludeSchema.optional(),
  where: AlbumSongWhereUniqueInputSchema,
}).strict() ;

export const AlbumSongUpdateArgsSchema: z.ZodType<Prisma.AlbumSongUpdateArgs> = z.object({
  select: AlbumSongSelectSchema.optional(),
  include: AlbumSongIncludeSchema.optional(),
  data: z.union([ AlbumSongUpdateInputSchema,AlbumSongUncheckedUpdateInputSchema ]),
  where: AlbumSongWhereUniqueInputSchema,
}).strict() ;

export const AlbumSongUpdateManyArgsSchema: z.ZodType<Prisma.AlbumSongUpdateManyArgs> = z.object({
  data: z.union([ AlbumSongUpdateManyMutationInputSchema,AlbumSongUncheckedUpdateManyInputSchema ]),
  where: AlbumSongWhereInputSchema.optional(),
}).strict() ;

export const AlbumSongDeleteManyArgsSchema: z.ZodType<Prisma.AlbumSongDeleteManyArgs> = z.object({
  where: AlbumSongWhereInputSchema.optional(),
}).strict() ;

export const PlaylistSongCreateArgsSchema: z.ZodType<Prisma.PlaylistSongCreateArgs> = z.object({
  select: PlaylistSongSelectSchema.optional(),
  include: PlaylistSongIncludeSchema.optional(),
  data: z.union([ PlaylistSongCreateInputSchema,PlaylistSongUncheckedCreateInputSchema ]),
}).strict() ;

export const PlaylistSongUpsertArgsSchema: z.ZodType<Prisma.PlaylistSongUpsertArgs> = z.object({
  select: PlaylistSongSelectSchema.optional(),
  include: PlaylistSongIncludeSchema.optional(),
  where: PlaylistSongWhereUniqueInputSchema,
  create: z.union([ PlaylistSongCreateInputSchema,PlaylistSongUncheckedCreateInputSchema ]),
  update: z.union([ PlaylistSongUpdateInputSchema,PlaylistSongUncheckedUpdateInputSchema ]),
}).strict() ;

export const PlaylistSongCreateManyArgsSchema: z.ZodType<Prisma.PlaylistSongCreateManyArgs> = z.object({
  data: z.union([ PlaylistSongCreateManyInputSchema,PlaylistSongCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const PlaylistSongCreateManyAndReturnArgsSchema: z.ZodType<Prisma.PlaylistSongCreateManyAndReturnArgs> = z.object({
  data: z.union([ PlaylistSongCreateManyInputSchema,PlaylistSongCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const PlaylistSongDeleteArgsSchema: z.ZodType<Prisma.PlaylistSongDeleteArgs> = z.object({
  select: PlaylistSongSelectSchema.optional(),
  include: PlaylistSongIncludeSchema.optional(),
  where: PlaylistSongWhereUniqueInputSchema,
}).strict() ;

export const PlaylistSongUpdateArgsSchema: z.ZodType<Prisma.PlaylistSongUpdateArgs> = z.object({
  select: PlaylistSongSelectSchema.optional(),
  include: PlaylistSongIncludeSchema.optional(),
  data: z.union([ PlaylistSongUpdateInputSchema,PlaylistSongUncheckedUpdateInputSchema ]),
  where: PlaylistSongWhereUniqueInputSchema,
}).strict() ;

export const PlaylistSongUpdateManyArgsSchema: z.ZodType<Prisma.PlaylistSongUpdateManyArgs> = z.object({
  data: z.union([ PlaylistSongUpdateManyMutationInputSchema,PlaylistSongUncheckedUpdateManyInputSchema ]),
  where: PlaylistSongWhereInputSchema.optional(),
}).strict() ;

export const PlaylistSongDeleteManyArgsSchema: z.ZodType<Prisma.PlaylistSongDeleteManyArgs> = z.object({
  where: PlaylistSongWhereInputSchema.optional(),
}).strict() ;

export const PlaylistCreateArgsSchema: z.ZodType<Prisma.PlaylistCreateArgs> = z.object({
  select: PlaylistSelectSchema.optional(),
  include: PlaylistIncludeSchema.optional(),
  data: z.union([ PlaylistCreateInputSchema,PlaylistUncheckedCreateInputSchema ]),
}).strict() ;

export const PlaylistUpsertArgsSchema: z.ZodType<Prisma.PlaylistUpsertArgs> = z.object({
  select: PlaylistSelectSchema.optional(),
  include: PlaylistIncludeSchema.optional(),
  where: PlaylistWhereUniqueInputSchema,
  create: z.union([ PlaylistCreateInputSchema,PlaylistUncheckedCreateInputSchema ]),
  update: z.union([ PlaylistUpdateInputSchema,PlaylistUncheckedUpdateInputSchema ]),
}).strict() ;

export const PlaylistCreateManyArgsSchema: z.ZodType<Prisma.PlaylistCreateManyArgs> = z.object({
  data: z.union([ PlaylistCreateManyInputSchema,PlaylistCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const PlaylistCreateManyAndReturnArgsSchema: z.ZodType<Prisma.PlaylistCreateManyAndReturnArgs> = z.object({
  data: z.union([ PlaylistCreateManyInputSchema,PlaylistCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const PlaylistDeleteArgsSchema: z.ZodType<Prisma.PlaylistDeleteArgs> = z.object({
  select: PlaylistSelectSchema.optional(),
  include: PlaylistIncludeSchema.optional(),
  where: PlaylistWhereUniqueInputSchema,
}).strict() ;

export const PlaylistUpdateArgsSchema: z.ZodType<Prisma.PlaylistUpdateArgs> = z.object({
  select: PlaylistSelectSchema.optional(),
  include: PlaylistIncludeSchema.optional(),
  data: z.union([ PlaylistUpdateInputSchema,PlaylistUncheckedUpdateInputSchema ]),
  where: PlaylistWhereUniqueInputSchema,
}).strict() ;

export const PlaylistUpdateManyArgsSchema: z.ZodType<Prisma.PlaylistUpdateManyArgs> = z.object({
  data: z.union([ PlaylistUpdateManyMutationInputSchema,PlaylistUncheckedUpdateManyInputSchema ]),
  where: PlaylistWhereInputSchema.optional(),
}).strict() ;

export const PlaylistDeleteManyArgsSchema: z.ZodType<Prisma.PlaylistDeleteManyArgs> = z.object({
  where: PlaylistWhereInputSchema.optional(),
}).strict() ;

export const UserCreateArgsSchema: z.ZodType<Prisma.UserCreateArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  data: z.union([ UserCreateInputSchema,UserUncheckedCreateInputSchema ]),
}).strict() ;

export const UserUpsertArgsSchema: z.ZodType<Prisma.UserUpsertArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereUniqueInputSchema,
  create: z.union([ UserCreateInputSchema,UserUncheckedCreateInputSchema ]),
  update: z.union([ UserUpdateInputSchema,UserUncheckedUpdateInputSchema ]),
}).strict() ;

export const UserCreateManyArgsSchema: z.ZodType<Prisma.UserCreateManyArgs> = z.object({
  data: z.union([ UserCreateManyInputSchema,UserCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const UserCreateManyAndReturnArgsSchema: z.ZodType<Prisma.UserCreateManyAndReturnArgs> = z.object({
  data: z.union([ UserCreateManyInputSchema,UserCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const UserDeleteArgsSchema: z.ZodType<Prisma.UserDeleteArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereUniqueInputSchema,
}).strict() ;

export const UserUpdateArgsSchema: z.ZodType<Prisma.UserUpdateArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  data: z.union([ UserUpdateInputSchema,UserUncheckedUpdateInputSchema ]),
  where: UserWhereUniqueInputSchema,
}).strict() ;

export const UserUpdateManyArgsSchema: z.ZodType<Prisma.UserUpdateManyArgs> = z.object({
  data: z.union([ UserUpdateManyMutationInputSchema,UserUncheckedUpdateManyInputSchema ]),
  where: UserWhereInputSchema.optional(),
}).strict() ;

export const UserDeleteManyArgsSchema: z.ZodType<Prisma.UserDeleteManyArgs> = z.object({
  where: UserWhereInputSchema.optional(),
}).strict() ;

export const AccessTokenCreateArgsSchema: z.ZodType<Prisma.AccessTokenCreateArgs> = z.object({
  select: AccessTokenSelectSchema.optional(),
  include: AccessTokenIncludeSchema.optional(),
  data: z.union([ AccessTokenCreateInputSchema,AccessTokenUncheckedCreateInputSchema ]),
}).strict() ;

export const AccessTokenUpsertArgsSchema: z.ZodType<Prisma.AccessTokenUpsertArgs> = z.object({
  select: AccessTokenSelectSchema.optional(),
  include: AccessTokenIncludeSchema.optional(),
  where: AccessTokenWhereUniqueInputSchema,
  create: z.union([ AccessTokenCreateInputSchema,AccessTokenUncheckedCreateInputSchema ]),
  update: z.union([ AccessTokenUpdateInputSchema,AccessTokenUncheckedUpdateInputSchema ]),
}).strict() ;

export const AccessTokenCreateManyArgsSchema: z.ZodType<Prisma.AccessTokenCreateManyArgs> = z.object({
  data: z.union([ AccessTokenCreateManyInputSchema,AccessTokenCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const AccessTokenCreateManyAndReturnArgsSchema: z.ZodType<Prisma.AccessTokenCreateManyAndReturnArgs> = z.object({
  data: z.union([ AccessTokenCreateManyInputSchema,AccessTokenCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const AccessTokenDeleteArgsSchema: z.ZodType<Prisma.AccessTokenDeleteArgs> = z.object({
  select: AccessTokenSelectSchema.optional(),
  include: AccessTokenIncludeSchema.optional(),
  where: AccessTokenWhereUniqueInputSchema,
}).strict() ;

export const AccessTokenUpdateArgsSchema: z.ZodType<Prisma.AccessTokenUpdateArgs> = z.object({
  select: AccessTokenSelectSchema.optional(),
  include: AccessTokenIncludeSchema.optional(),
  data: z.union([ AccessTokenUpdateInputSchema,AccessTokenUncheckedUpdateInputSchema ]),
  where: AccessTokenWhereUniqueInputSchema,
}).strict() ;

export const AccessTokenUpdateManyArgsSchema: z.ZodType<Prisma.AccessTokenUpdateManyArgs> = z.object({
  data: z.union([ AccessTokenUpdateManyMutationInputSchema,AccessTokenUncheckedUpdateManyInputSchema ]),
  where: AccessTokenWhereInputSchema.optional(),
}).strict() ;

export const AccessTokenDeleteManyArgsSchema: z.ZodType<Prisma.AccessTokenDeleteManyArgs> = z.object({
  where: AccessTokenWhereInputSchema.optional(),
}).strict() ;