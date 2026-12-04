import type { OpenAPITSOptions } from 'openapi-typescript';
import { resolvePublicApiUrl } from './src/lib/api/public-api-url';

/**
 * The document comes from a file on disk when OPENAPI_SPEC is set (no running API needed), otherwise
 * from the running Public API at PUBLIC_API_URL.
 */
export const resolveInput = (env: NodeJS.ProcessEnv = process.env): string => {
    if (env.OPENAPI_SPEC) {
        return env.OPENAPI_SPEC;
    }

    return `${resolvePublicApiUrl(env)}/openapi/v1.json`;
};

const config: OpenAPITSOptions & { output: string } = {
    output: 'src/lib/api/generated/schema.ts',
};

export default config;
