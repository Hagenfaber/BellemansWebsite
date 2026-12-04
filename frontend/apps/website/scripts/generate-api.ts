import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import openapiTS, { astToString } from 'openapi-typescript';
import config, { resolveInput } from '../openapi-ts.config';

// Usage: OPENAPI_SPEC=/path/to/openapi.json bun run generate:api   (document on disk)
//        PUBLIC_API_URL=http://localhost:5101 bun run generate:api (running Brickhouse.Public.Api)
const toSource = (input: string): string | URL => {
    if (/^https?:\/\//.test(input)) {
        return input;
    }

    const path = isAbsolute(input) ? input : resolve(process.cwd(), input);
    return pathToFileURL(path);
};

const input = resolveInput();
console.log(`reading ${input}`);

const ast = await openapiTS(toSource(input), config);
const outPath = resolve(import.meta.dirname, '..', config.output);
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, astToString(ast));
console.log(`wrote ${outPath}`);
