
export type SafeErrorCode =
  | "INVALID_REQUEST"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR"
  | "SERVICE_UNAVAILABLE";

const ERROR_STATUS_CODES: Record<SafeErrorCode, number> = {
  INVALID_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

type SafeErrorOptions = {
  code: SafeErrorCode;
  message: string;
};

export type SafeErrorResponse = {
  status: number;
  body: {
    success: false;
    error: {
      code: SafeErrorCode;
      message: string;
    };
  };
};

/**
 * Creates a consistent API error response.
 * HTTP status is determined by the error code.
 */
export function createSafeErrorResponse(
  options: SafeErrorOptions,
): SafeErrorResponse {
  return {
    status: ERROR_STATUS_CODES[options.code],
    body: {
      success: false,
      error: {
        code: options.code,
        message: options.message,
      },
    },
  };
}

/**
 * Returns a generic internal server error.
 */
export function createInternalErrorResponse(): SafeErrorResponse {
  return createSafeErrorResponse({
    code: "INTERNAL_ERROR",
    message: "An unexpected error occurred.",
  });
}
