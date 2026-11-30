# Room Booking API Contract v1

Group: 14
This document supplements API_SPEC_v1.md.
These are project design decisions, defined before implementation.

## 1. Data model

Rooms are fixed:
[
  {"id":"room1"},
  {"id":"room2"}
]

A booking has exactly these response fields:
{
  "id":"b1",
  "roomId":"room1",
  "userId":"user1",
  "startTime":"2026-12-01T09:00:00.000Z",
  "endTime":"2026-12-01T10:00:00.000Z",
  "status":"active"
}

- Booking IDs are b1, b2, ... in successful creation order.
- Failed requests do not consume IDs.
- status is either active or cancelled.
- Successful responses use application/json.
- All timestamps in responses use UTC with three millisecond digits.
- Error responses have the form {"error":"ERROR_CODE"}.
- Rejected requests must not change stored bookings.

## 2. User identification

GET /rooms is public.

All booking endpoints require X-User-Id.
Only user1 and user2 are accepted.
A missing or invalid identity returns:
401 {"error":"UNAUTHORIZED"}

Identity is simulated for local testing, not production authentication.
The server derives ownership from the header.
Clients cannot supply userId in the request body.

## 3. GET /rooms

Return 200 with the fixed room array, in room1, room2 order.

## 4. POST /bookings

Require a JSON object with exactly:
roomId, startTime, endTime.

Return 201 with the created booking object.
The initial status is active.

Validation order, after identity validation:

1. Malformed JSON:
   400 {"error":"INVALID_JSON"}

2. Content-Type is not application/json:
   415 {"error":"UNSUPPORTED_MEDIA_TYPE"}

3. Body is missing, null, an array, or not an object;
   required keys are missing; or extra keys are present:
   400 {"error":"INVALID_BODY"}

4. roomId is not a non-empty string:
   400 {"error":"INVALID_ROOM_ID"}

5. roomId is not room1 or room2:
   404 {"error":"ROOM_NOT_FOUND"}

6. Either timestamp is invalid:
   400 {"error":"INVALID_TIMESTAMP"}

7. startTime is not earlier than endTime:
   400 {"error":"INVALID_TIME_ORDER"}

8. Duration is below 30 minutes or above 120 minutes:
   400 {"error":"INVALID_DURATION"}

9. The interval overlaps an active booking in the same room:
   409 {"error":"BOOKING_CONFLICT"}

Timestamp validation:
- Both values must be strings.
- Accept YYYY-MM-DDTHH:mm:ssZ or YYYY-MM-DDTHH:mm:ss.sssZ.
- Dates and times must be valid calendar values.
- Reject offsets, missing Z, whitespace, and leap seconds.
- Reject invalid dates even if a parser normalizes them.
- Compare durations using exact milliseconds.
- Do not require the booking to be in the future.

Overlap rule:
newStart < existingEnd AND newEnd > existingStart.

- Apply the rule across all users.
- Ignore cancelled bookings.
- Ignore bookings in other rooms.
- Equal endpoints are adjacent and allowed.

## 5. GET /bookings

Return 200 with an array of the current user's bookings.
Include both active and cancelled bookings.
Order by successful creation order.
Return [] when the user has no bookings.
Never include another user's bookings.

## 6. GET /bookings/:id

After identity validation:
- Unknown ID: 404 {"error":"BOOKING_NOT_FOUND"}
- Another user's booking: 403 {"error":"FORBIDDEN"}
- Own booking: 200 with the booking object.

Cancelled bookings remain retrievable by their owner.
IDs are exact strings; do not coerce or normalize them.

## 7. POST /bookings/:id/cancel

Send this request without a body.

After identity validation:
- Unknown ID: 404 {"error":"BOOKING_NOT_FOUND"}
- Another user's booking: 403 {"error":"FORBIDDEN"}
- Own booking already cancelled:
  409 {"error":"ALREADY_CANCELLED"}
- Own active booking:
  change status to cancelled and return 200 with the booking object.

Cancellation preserves the booking ID and all other fields.
Cancellation releases the interval for future booking requests.

## 8. Request handling order

For supported booking endpoints:
identity -> JSON parsing -> endpoint validation -> state change.

For unknown paths or unsupported methods:
404 {"error":"NOT_FOUND"}

The v1 contract does not support query parameters.
Tests and documented examples omit query parameters.

## 9. Reset and isolation

- Each application instance starts with the two fixed rooms,
  no bookings, and next booking ID b1.
- Automated tests create a fresh application instance per test.
- Restart the local server before each independent Postman run.
- Requests within one workflow share that run's state.
- No reset HTTP endpoint is added.
- The five business endpoints remain the entire API scope.

## 10. Evidence

- Preserve this contract before writing implementation code.
- Preserve failing and passing TDD outputs.
- A setup error alone is not evidence of a behavioral test failure.
- Record specification changes explicitly.
- Never invent results or reconstruct past development activity.