import type { Tagged } from 'type-fest';

export type Uuid = Tagged<string, 'generalUuid'>;

export type UserId = Tagged<Uuid, 'UserId'>;
export type ClientId = Tagged<Uuid, 'ClientId'>;
export type ProviderClassId = Tagged<Uuid, 'ProviderClassId'>;
export type SongId = Tagged<Uuid, 'SongId'>;
export type ProviderId = Tagged<Uuid, 'ProviderId'>;

export type ProviderToken = Tagged<string, 'ProviderToken'>;

export type AbsolutePath = Tagged<string, 'AbsolutePath'>;
