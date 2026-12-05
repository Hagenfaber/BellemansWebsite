import type { JSX } from 'react';
import type { Graph, IdReference, ImageObject, LocalBusinessLeaf, Thing } from 'schema-dts';
import type { ResolvedImage } from '@/lib/api/types';

/**
 * A location typed `LocalBusiness`, alone or together with the site's more specific business type (such as
 * `ProfessionalService`), which comes from the CMS and so is not one of the literal types schema-dts knows.
 */
export type LocalBusinessNode = Omit<LocalBusinessLeaf, '@type'> & {
    '@type': 'LocalBusiness' | readonly ['LocalBusiness', string];
};

export type StructuredDataNode = Thing | LocalBusinessNode;

/** One `@graph` per page: every node is typed by schema-dts, the nodes refer to each other by `@id`. */
export type StructuredDataGraph = Omit<Graph, '@graph'> & { '@graph': readonly StructuredDataNode[] };

export const SCHEMA_CONTEXT = 'https://schema.org';

const isEmpty = (value: unknown) => value === undefined || value === '' || (Array.isArray(value) && value.length === 0);

/**
 * Drops empty properties, so a field the site leaves blank is simply absent from the JSON-LD. Only optional
 * properties can be empty (a node's `@type` and `@id` never are), so the node keeps its type.
 */
export const compact = <T extends object>(node: T): T =>
    Object.fromEntries(Object.entries(node).filter(([, value]) => !isEmpty(value))) as T;

export const idReference = (id: string): IdReference => ({ '@id': id });

/**
 * An image as a schema.org ImageObject; the alt text becomes its caption. No width/height: schema.org wants a
 * Distance or QuantitativeValue there, and search engines read the dimensions from the file anyway.
 */
export const toImageObject = (image: ResolvedImage, id?: string): ImageObject =>
    compact({
        '@type': 'ImageObject',
        '@id': id,
        url: image.url,
        contentUrl: image.url,
        caption: image.alt,
    });

/** `<` is escaped so a text from the CMS can never close the script element early. */
export const jsonLdScript = (data: object): JSX.IntrinsicElements['script'] => ({
    type: 'application/ld+json',
    children: JSON.stringify(data).replaceAll('<', '\\u003c'),
});
