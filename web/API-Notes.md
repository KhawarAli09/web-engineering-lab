
# Lab 08 – API Design and JSON APIs

## 1. API Overview

This lab implements a JSON API for managing feedback using Next.js Route Handlers.

**API Endpoint:**
`/api/feedback`

**Supported Methods:**
- GET – Retrieve feedback.
- POST – Create new feedback.

Feedback records are stored in the existing `data/feedback.json` file.

### Feedback JSON Structure

```json
{
  "id": 123,
  "name": "Ava",
  "message": "Helpful session"
}
```

## 2. GET API – Retrieve Feedback

The GET endpoint retrieves feedback records and supports two pagination methods.

### A. Offset Pagination

**Example Request:**

```http
GET /api/feedback?limit=2&offset=0
```

- `limit`: Number of records to return.
- `offset`: Number of records to skip.
- Default limit: 10.
- Default offset: 0.
- Maximum limit: 50.

Records are returned in newest-first order.

**Example Response:**

```json
{
  "data": [
    {
      "id": 1797590881462,
      "name": "Ava",
      "message": "Helpful session"
    },
    {
      "id": 1797432102892,
      "name": "Khawar Ali",
      "message": "welcome"
    }
  ],
  "page": {
    "limit": 2,
    "offset": 0,
    "hasMore": true
  }
}
```

### B. Cursor Pagination

**Example Request:**

```http
GET /api/feedback?limit=1&after=1797431774541
```

The `after` parameter specifies the last processed feedback ID.

- Returns records with IDs greater than the cursor.
- Records are returned in ascending ID order.
- `nextCursor` contains the last returned ID when another page exists.
- If no more records exist, `nextCursor` is null.

**Example Response:**

```json
{
  "data": [
    {
      "id": 1797432102892,
      "name": "Khawar Ali",
      "message": "welcome"
    }
  ],
  "page": {
    "limit": 1,
    "hasMore": false,
    "nextCursor": null
  }
}
```

### Pagination Comparison

| Offset Pagination | Cursor Pagination |
|---|---|
| Uses offset | Uses after ID |
| Newest records first | Ascending ID order |
| Can be affected by new records | More stable when new records are inserted |
| Useful for simple page navigation | Useful for sequential data loading |

### GET Validation

- Limit must be a whole number between 0 and 50.
- Offset must be a non-negative whole number.
- Cursor must be a positive whole number.
- Offset and cursor cannot be used together.
- Invalid parameters return HTTP 400.

## 3. POST API – Create Feedback

The POST endpoint creates a new feedback record.

**Endpoint:**

```http
POST /api/feedback
```

**Required Header:**

```http
Idempotency-Key: lab08-demo-001
Content-Type: application/json
```

**Request Body:**

```json
{
  "name": "Ava",
  "message": "Helpful session"
}
```

### Validation Rules

| Field | Requirement |
|---|---|
| Name | Required, 1–80 characters |
| Message | Required, 1–1000 characters |
| Idempotency-Key | Required, 1–100 visible ASCII characters |

Name and message are trimmed before validation and storage.

### Successful Response

A new feedback record returns:

**HTTP 201 Created**

```json
{
  "id": 1797590881462,
  "name": "Ava",
  "message": "Helpful session"
}
```

## 4. Idempotency Handling

Idempotency prevents duplicate feedback records when the same request is submitted multiple times.

The API uses an in-memory JavaScript Map to store:

- Idempotency key.
- Normalized request data.
- Original response.

### Idempotency Scenarios

| Scenario | HTTP Status | Behavior |
|---|---:|---|
| New key | 201 | Creates feedback |
| Same key and same data | 200 | Returns original response |
| Same key and different data | 409 | Rejects request |

When the same request is replayed, the API returns:

```http
Idempotency-Replayed: true
```

No additional feedback record is created.

## 5. Error Handling

The API uses appropriate HTTP status codes for errors.

| Status Code | Error Code | Description |
|---|---|---|
| 400 | INVALID_QUERY | Invalid pagination parameters |
| 400 | INVALID_CURSOR | Invalid cursor value |
| 400 | INVALID_JSON | Malformed JSON |
| 400 | INVALID_IDEMPOTENCY_KEY | Missing or invalid key |
| 422 | VALIDATION_ERROR | Invalid feedback fields |
| 409 | IDEMPOTENCY_KEY_CONFLICT | Same key with different data |

**Example Error Response:**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Name must contain 1–80 characters."
  }
}
```

## 6. Testing Results

The API was tested using Windows PowerShell.

| Test Case | Expected Status | Observed Status | Result |
|---|---:|---:|---|
| Create feedback | 201 | 201 | Passed |
| Replay same request | 200 | 200 | Passed |
| Same key with different data | 409 | 409 | Passed |
| Invalid JSON | 400 | 400 | Passed |
| Empty name | 422 | 422 | Passed |
| Message exceeding 1000 characters | 422 | 422 | Passed |
| Missing idempotency key | 400 | 400 | Passed |
| GET offset pagination | 200 | 200 | Passed |
| GET cursor pagination | 200 | 200 | Passed |
| Invalid pagination parameters | 400 | 400 | Passed |
| Lab 07 feedback page | Working | Working | Passed |

### Important Test Observations

**POST Creation:**
- Created feedback for Ava.
- Generated ID: `1797590881462`.
- Returned HTTP 201.

**POST Replay:**
- Repeated the same request with the same key.
- Returned HTTP 200.
- Returned the original feedback ID.
- Included `Idempotency-Replayed: true`.

**POST Conflict:**
- Reused the same key with different feedback data.
- Returned HTTP 409.
- Error code: `IDEMPOTENCY_KEY_CONFLICT`.

**GET Pagination:**
- Returned feedback records successfully.
- Newest records appeared first in offset pagination.
- Cursor pagination returned records in ascending ID order.

**Lab 07 Compatibility:**
- The original feedback page continued working.
- Existing records remained available.

## 7. Storage and Implementation Limitations

The application uses a JSON file for feedback storage and an in-memory Map for idempotency records.

The in-memory Map has some limitations:

1. Idempotency records are lost when the server restarts.
2. Multiple server instances cannot share the same Map.
3. Concurrent requests may cause race conditions.

For production applications, a database with unique constraints and transaction-based handling would be more reliable.

A database would also provide safer concurrent feedback storage than a simple JSON file.

## 8. Conclusion

This lab implemented GET and POST JSON API endpoints using Next.js Route Handlers.

Offset pagination, cursor pagination, input validation, error handling, and idempotency were implemented and tested successfully.

The original Lab 07 feedback functionality also continued working after the new API implementation.
