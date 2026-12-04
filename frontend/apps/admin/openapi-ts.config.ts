import type { OpenAPITSOptions } from 'openapi-typescript';
import ts from 'typescript';

const DEFAULT_ADMIN_API_URL = 'http://localhost:5201';

const NUMBER_NODE = ts.factory.createKeywordTypeNode(ts.SyntaxKind.NumberKeyword);
const NULL_NODE = ts.factory.createLiteralTypeNode(ts.factory.createNull());
const NUMBER_OR_NULL_NODE = ts.factory.createUnionTypeNode([NUMBER_NODE, NULL_NODE]);
const NUMBER_FORMATS = new Set(['int32', 'int64', 'double', 'float']);

/**
 * The document comes from a file on disk when OPENAPI_SPEC is set (no running API needed), otherwise
 * from the running Admin API at ADMIN_API_URL. The Admin API publishes it in Development only.
 */
export const resolveInput = (env: NodeJS.ProcessEnv = process.env): string => {
    if (env.OPENAPI_SPEC) {
        return env.OPENAPI_SPEC;
    }

    return `${env.ADMIN_API_URL ?? DEFAULT_ADMIN_API_URL}/openapi/v1.json`;
};

type SchemaTypes = { format?: unknown; type?: unknown };

/**
 * .NET 10 documents every number (integer or double) as `number | string` (it accepts numbers in strings
 * on input), but it always writes a JSON number. Responses are typed as the number they are.
 */
const numberNode = (schemaObject: SchemaTypes) => {
    if (typeof schemaObject.format !== 'string' || !NUMBER_FORMATS.has(schemaObject.format)) {
        return undefined;
    }

    if (!Array.isArray(schemaObject.type)) {
        return undefined;
    }

    return schemaObject.type.includes('null') ? NUMBER_OR_NULL_NODE : NUMBER_NODE;
};

const config: OpenAPITSOptions & { output: string } = {
    output: 'src/lib/api/generated/schema.ts',
    // String-literal unions (`'Text' | 'LongText' | 'Markdown'`), so feature code compares kinds
    // without importing a runtime enum from the generated file.
    enum: false,
    transform: (schemaObject) => numberNode(schemaObject as SchemaTypes),
};

export default config;
