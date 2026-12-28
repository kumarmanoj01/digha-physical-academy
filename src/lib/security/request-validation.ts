
import { z } from "zod";

const DEFAULT_MAX_BODY_SIZE = 20 * 1024;

type ValidationFailure = {
  success: false;
  status: 400 | 413 | 415;
  error:
    | "invalid_request"
    | "invalid_json"
    | "payload_too_large"
    | "unsupported_media_type";
  message: string;
};

type ValidationSuccess<T> = {
  success: true;
  data: T;
};

export type RequestValidationResult<T> =
  | ValidationSuccess<T>
  | ValidationFailure;

/**
 * Reads a JSON request with a strict body-size limit
 * and validates its contents using a Zod schema.
 */
export async function validateJsonRequest<T extends z.ZodType>(
  request: Request,
  schema: T,
  maxBytes: number = DEFAULT_MAX_BODY_SIZE,
): Promise<RequestValidationResult<z.output<T>>> {
  if (!Number.isSafeInteger(maxBytes) || maxBytes <= 0) {
    throw new Error("Invalid request body size configuration.");
  }

  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    ?.trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    return {
      success: false,
      status: 415,
      error: "unsupported_media_type",
      message: "Content-Type must be application/json.",
    };
  }

  if (!request.body) {
    return {
      success: false,
      status: 400,
      error: "invalid_request",
      message: "Request body is required.",
    };
  }

  const contentLength = request.headers.get("content-length");

  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength.trim())) {
      return {
        success: false,
        status: 400,
        error: "invalid_request",
        message: "Invalid Content-Length header.",
      };
    }

    const declaredSize = Number(contentLength);

    if (!Number.isSafeInteger(declaredSize)) {
      return {
        success: false,
        status: 400,
        error: "invalid_request",
        message: "Invalid Content-Length header.",
      };
    }

    if (declaredSize > maxBytes) {
      return {
        success: false,
        status: 413,
        error: "payload_too_large",
        message: "Request body is too large.",
      };
    }
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      totalBytes += value.byteLength;

      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => undefined);

        return {
          success: false,
          status: 413,
          error: "payload_too_large",
          message: "Request body is too large.",
        };
      }

      chunks.push(value);
    }
  } catch {
    return {
      success: false,
      status: 400,
      error: "invalid_request",
      message: "Unable to read request body.",
    };
  } finally {
    reader.releaseLock();
  }

  let bodyText: string;

  try {
    const bodyBytes = new Uint8Array(totalBytes);
    let offset = 0;

    for (const chunk of chunks) {
      bodyBytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    bodyText = new TextDecoder("utf-8", {
      fatal: true,
    }).decode(bodyBytes);
  } catch {
    return {
      success: false,
      status: 400,
      error: "invalid_json",
      message: "Request body must contain valid UTF-8 JSON.",
    };
  }

  let payload: unknown;

  try {
    payload = JSON.parse(bodyText);
  } catch {
    return {
      success: false,
      status: 400,
      error: "invalid_json",
      message: "Request body must contain valid JSON.",
    };
  }

  const result = schema.safeParse(payload);

  if (!result.success) {
    return {
      success: false,
      status: 400,
      error: "invalid_request",
      message: "Request validation failed.",
    };
  }

  return {
    success: true,
    data: result.data,
  };
}
