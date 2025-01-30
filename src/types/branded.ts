import type { Tagged } from 'type-fest';
import { validate as validateUuid } from 'uuid';

export type Uuid = Tagged<string, 'generalUuid'>;

type CustomValidator<T> = (value: T) => boolean;

export function isUuid(value: string) {
  return validateUuid(value);
}

export function customNullable<T>(validator: CustomValidator<T>) {
  return (value: T | null) => value === null || validator(value);
}

export type UserId = Tagged<Uuid, 'UserId'>;
export type ClientId = Tagged<Uuid, 'ClientId'>;
export type ProviderClassId = Tagged<Uuid, 'ProviderClassId'>;
export type SongId = Tagged<Uuid, 'SongId'>;
export type ArtistId = Tagged<Uuid, 'ArtistId'>;
export type AlbumId = Tagged<Uuid, 'AlbumId'>;
export type ProviderId = Tagged<Uuid, 'ProviderId'>;
export type EventId = Tagged<Uuid, 'EventId'>;
export type PlaylistId = Tagged<Uuid, 'PlaylistId'>;

export function isString(value: any) {
  return typeof value === 'string';
}

export type ProviderToken = Tagged<string, 'ProviderToken'>;

export type AbsolutePath = Tagged<string, 'AbsolutePath'>;
