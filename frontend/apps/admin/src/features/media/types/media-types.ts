import type { components } from '@generated/schema';

/** One file in the media library, as the list, an upload and an update return it. */
export type MediaItem = components['schemas']['MediaResponse'];
/** A media item with every place that uses it. */
export type MediaDetail = components['schemas']['MediaDetailResponse'];
export type MediaUsage = components['schemas']['MediaUsageResponse'];
export type UpdateMediaRequest = components['schemas']['UpdateMediaRequest'];
/** The body of a 409 on delete: the item is still in use, and where. */
export type MediaInUseProblem = components['schemas']['MediaInUseProblemDetails'];

export type MediaKind = MediaItem['kind'];

/** The library's kind filter: one kind, or both. */
export type MediaKindFilter = MediaKind | 'all';

/** A point on an image as fractions of its width and height, 0 to 1 from the top left. */
export type FocalPoint = { x: number; y: number };

/** A rectangle in fractions of the image, 0 to 1 from the top left. */
export type NormalizedRect = { x: number; y: number; width: number; height: number };
