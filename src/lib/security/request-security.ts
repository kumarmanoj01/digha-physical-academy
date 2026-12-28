
export type RequestSecurityFailure = {
  success: false;
  status: 403 | 405;
  error: "forbidden" | "method_not_allowed";
  message: string;
};

export type RequestSecuritySuccess = {
  success: true;
};

export type RequestSecurityResult =
  | RequestSecuritySuccess
  | RequestSecurityFailure;

type RequestSecurityOptions = {
  allowedMethods: readonly string[];
  allowedOrigins: readonly string[];
  requireOrigin?: boolean;
};

function normalizeAllowedOrigin(origin: string): string {
  if (typeof origin !== "string" || origin.trim() === "") {
    throw new Error("Invalid allowed origin configuration.");
  }

  let url: URL;

  try {
    url = new URL(origin);
  } catch {
    throw new Error("Invalid allowed origin configuration.");
  }

  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username !== "" ||
    url.password !== "" ||
    url.pathname !== "/" ||
    url.search !== "" ||
    url.hash !== ""
  ) {
    throw new Error("Invalid allowed origin configuration.");
  }

  return url.origin;
}

export function validateRequestSecurity(
  request: Request,
  options: RequestSecurityOptions,
): RequestSecurityResult {
  const {
    allowedMethods,
    allowedOrigins,
    requireOrigin = true,
  } = options;

  if (
    !Array.isArray(allowedMethods) ||
    allowedMethods.length === 0 ||
    !Array.isArray(allowedOrigins) ||
    allowedOrigins.length === 0
  ) {
    throw new Error("Request security configuration is incomplete.");
  }

  const normalizedMethods = allowedMethods.map((method) => {
    if (typeof method !== "string") {
      throw new Error("Invalid allowed method configuration.");
    }

    const normalized = method.trim().toUpperCase();

    if (!/^[A-Z]+$/.test(normalized)) {
      throw new Error("Invalid allowed method configuration.");
    }

    return normalized;
  });

  const normalizedOrigins = allowedOrigins.map(
    normalizeAllowedOrigin,
  );

  const method = request.method.toUpperCase();

  if (!normalizedMethods.includes(method)) {
    return {
      success: false,
      status: 405,
      error: "method_not_allowed",
      message: "Request method is not allowed.",
    };
  }

  const origin = request.headers.get("origin");

  if (!origin) {
    if (requireOrigin) {
      return {
        success: false,
        status: 403,
        error: "forbidden",
        message: "Request origin is required.",
      };
    }

    return { success: true };
  }

  if (origin === "null") {
    return {
      success: false,
      status: 403,
      error: "forbidden",
      message: "Request origin is not allowed.",
    };
  }

  let requestOrigin: string;

  try {
    const parsedOrigin = new URL(origin);

    if (
      !["http:", "https:"].includes(parsedOrigin.protocol) ||
      parsedOrigin.username !== "" ||
      parsedOrigin.password !== "" ||
      parsedOrigin.origin === "null"
    ) {
      throw new Error("Invalid origin.");
    }

    requestOrigin = parsedOrigin.origin;
  } catch {
    return {
      success: false,
      status: 403,
      error: "forbidden",
      message: "Invalid request origin.",
    };
  }

  if (!normalizedOrigins.includes(requestOrigin)) {
    return {
      success: false,
      status: 403,
      error: "forbidden",
      message: "Request origin is not allowed.",
    };
  }

  return { success: true };
}
