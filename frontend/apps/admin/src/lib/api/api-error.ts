/** A validation finding in a v2 problem: a stable code, the server's message and where it applies. */
export type ProblemIssue = {
    severity?: 'error' | 'warning';
    code: string;
    message: string;
    /** Like `fromPath` or `sections[2].values.title.nl`. */
    path: string;
};

/**
 * An RFC 7807 problem as the Admin API writes it. A 400 also carries `errors` (camelCase request field
 * to messages, `''` for a failure that belongs to no field); domain failures carry `validationKeys`
 * (such as `Language.CodeInvalid`) and v2 document validation `issues`, which is what the UI translates.
 */
export type ProblemDetails = {
    title?: string | null;
    detail?: string | null;
    status?: number | null;
    errors?: Record<string, string[]>;
    validationKeys?: string[];
    issues?: ProblemIssue[];
};

export const HTTP_STATUS = {
    badRequest: 400,
    unauthorized: 401,
    forbidden: 403,
    notFound: 404,
    conflict: 409,
} as const;

const isProblem = (body: unknown): body is ProblemDetails => typeof body === 'object' && body !== null;

/** A non-2xx answer from the Admin API (through the BFF), with the problem it described, if any. */
export class ApiError extends Error {
    readonly status: number;
    readonly problem: ProblemDetails | undefined;

    constructor(status: number, body: unknown) {
        const problem = isProblem(body) ? body : undefined;
        super(problem?.detail ?? problem?.title ?? `HTTP ${status}`);
        this.name = 'ApiError';
        this.status = status;
        this.problem = problem;
    }
}

/** The session is gone: the BFF answered 401. The app is already on its way to the login. */
export class UnauthorizedError extends Error {
    constructor() {
        super('The session has expired.');
        this.name = 'UnauthorizedError';
    }
}

export const hasStatus = (error: unknown, status: number): error is ApiError =>
    error instanceof ApiError && error.status === status;

/** A 4xx other than a lost session: asking again gives the same answer. */
export const isClientError = (error: unknown): boolean => {
    if (error instanceof UnauthorizedError) {
        return true;
    }

    return error instanceof ApiError && error.status >= 400 && error.status < 500;
};

type FetchResult<T> = { data?: T; error?: unknown; response: Response };

/** The payload of a successful openapi-fetch call; anything else becomes an {@link ApiError}. */
export const unwrap = <T>(result: FetchResult<T>): T => {
    if (!result.response.ok) {
        throw new ApiError(result.response.status, result.error);
    }

    return result.data as T;
};
