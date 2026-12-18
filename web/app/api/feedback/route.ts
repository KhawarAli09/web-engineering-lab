
import { NextRequest, NextResponse } from "next/server";
import {
  addFeedback,
  getFeedback,
  type Feedback,
} from "@/lib/feedback";

export const runtime = "nodejs";

// Store idempotency records in memory
type IdempotencyEntry = {
  normalized: {
    name: string;
    message: string;
  };
  result: Feedback;
};

const idempotencyStore = new Map<string, IdempotencyEntry>();

// Common error response
function errorResponse(
  status: number,
  code: string,
  message: string
) {
  return NextResponse.json(
    {
      error: {
        code,
        message,
      },
    },
    { status }
  );
}

// GET: Read feedback with pagination
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const limitParam = searchParams.get("limit");
  const offsetParam = searchParams.get("offset");
  const afterParam = searchParams.get("after");

  const limit = limitParam === null ? 10 : Number(limitParam);
  const offset = offsetParam === null ? 0 : Number(offsetParam);

  // Validate limit and offset
  if (
    (limitParam !== null && !/^\d+$/.test(limitParam)) ||
    (offsetParam !== null && !/^\d+$/.test(offsetParam)) ||
    !Number.isSafeInteger(limit) ||
    !Number.isSafeInteger(offset) ||
    limit < 0 ||
    offset < 0 ||
    limit > 50
  ) {
    return errorResponse(
      400,
      "INVALID_QUERY",
      "Limit must be 0–50 and offset must be a non-negative whole number."
    );
  }

  // Do not allow both pagination methods
  if (afterParam !== null && offsetParam !== null) {
    return errorResponse(
      400,
      "INVALID_QUERY",
      "Use either cursor pagination or offset pagination, not both."
    );
  }

  const allFeedback = await getFeedback();

  // Cursor pagination
  if (afterParam !== null) {
    if (
      !/^[1-9]\d*$/.test(afterParam) ||
      !Number.isSafeInteger(Number(afterParam))
    ) {
      return errorResponse(
        400,
        "INVALID_CURSOR",
        "After must be a positive whole number."
      );
    }

    const after = Number(afterParam);

    const matching = allFeedback
      .filter((item) => item.id > after)
      .sort((a, b) => a.id - b.id);

    const results = matching.slice(0, limit + 1);
    const hasMore = limit > 0 && results.length > limit;
    const data = results.slice(0, limit);

    return NextResponse.json({
      data,
      page: {
        limit,
        hasMore,
        nextCursor: hasMore
          ? data[data.length - 1].id
          : null,
      },
    });
  }

  // Offset pagination
  const newestFirst = [...allFeedback].sort(
    (a, b) => b.id - a.id
  );

  const data = newestFirst.slice(offset, offset + limit);
  const hasMore = offset + data.length < newestFirst.length;

  return NextResponse.json({
    data,
    page: {
      limit,
      offset,
      hasMore,
    },
  });
}

// POST: Create feedback with idempotency
export async function POST(request: NextRequest) {
  // Read and validate idempotency key
  const key = request.headers.get("Idempotency-Key");

  if (!key || !/^[\x21-\x7E]{1,100}$/.test(key)) {
    return errorResponse(
      400,
      "INVALID_IDEMPOTENCY_KEY",
      "A valid Idempotency-Key header is required (1–100 visible ASCII characters)."
    );
  }

  // Safely parse JSON
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse(
      400,
      "INVALID_JSON",
      "Request body must contain valid JSON."
    );
  }

  // Validate body structure
  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    return errorResponse(
      422,
      "VALIDATION_ERROR",
      "Request body must be a JSON object."
    );
  }

  const data = body as Record<string, unknown>;

  // Validate name and message
  if (
    typeof data.name !== "string" ||
    typeof data.message !== "string"
  ) {
    return errorResponse(
      422,
      "VALIDATION_ERROR",
      "Name and message must be strings."
    );
  }

  const name = data.name.trim();
  const message = data.message.trim();

  if (name.length === 0 || name.length > 80) {
    return errorResponse(
      422,
      "VALIDATION_ERROR",
      "Name must contain 1–80 characters."
    );
  }

  if (message.length === 0 || message.length > 1000) {
    return errorResponse(
      422,
      "VALIDATION_ERROR",
      "Message must contain 1–1000 characters."
    );
  }

  // Check whether this key was already used
  const existing = idempotencyStore.get(key);

  if (existing) {
    const sameRequest =
      existing.normalized.name === name &&
      existing.normalized.message === message;

    // Same key and same request: replay original result
    if (sameRequest) {
      return NextResponse.json(existing.result, {
        status: 200,
        headers: {
          "Idempotency-Replayed": "true",
        },
      });
    }

    // Same key but different request
    return errorResponse(
      409,
      "IDEMPOTENCY_KEY_CONFLICT",
      "This Idempotency-Key was already used with different data."
    );
  }

  // Create new feedback
  const item = await addFeedback(name, message);

  // Save key, normalized request and original result
  idempotencyStore.set(key, {
    normalized: {
      name,
      message,
    },
    result: item,
  });

  return NextResponse.json(item, {
    status: 201,
  });
}
