# Room Booking API Specification v1

Status: Draft
Group: 14

## Purpose
Develop a local meeting-room booking API and evaluate whether
systematic tests detect faults missed by happy-path tests.

## Scope
- Node.js and Express.
- Two test users: user1 and user2.
- Two rooms: room1 and room2.
- Resettable in-memory data.
- Sequential requests.
- No UI, persistent database, production authentication,
  or concurrency guarantees.

## Proposed endpoints
- GET /rooms: list the two rooms.
- POST /bookings: create a booking.
- GET /bookings: list the current user's bookings.
- GET /bookings/:id: retrieve the current user's booking.
- POST /bookings/:id/cancel: cancel the current user's booking.

## User identification
- Use the X-User-Id request header for protected endpoints.
- Accept only user1 and user2.
- This header simulates user identity for local tests.
- It is not production authentication.
- GET /rooms does not require user identification.

## Booking rules
- Fields: roomId, startTime, endTime.
- Timestamps use UTC.
- Duration must be between 30 and 120 minutes, inclusive.
- startTime must be earlier than endTime.
- Intervals are half-open: [startTime, endTime).
- Adjacent bookings are allowed.
- Active bookings in the same room must not overlap.
- Bookings in different rooms may overlap.
- Cancelled bookings no longer block the room.
- Users may only list, retrieve, and cancel their own bookings.

## Testing plan
- Define exact responses and validation rules before implementation.
- Preserve TDD Red-Green-Refactor evidence.
- Use Jest for unit and HTTP integration tests.
- Use Postman for HTTP workflows.
- Freeze the baseline suite before adding targeted tests.
- Compare baseline and enhanced suites on the same API revision
  and mutant set.
- Report Postman results separately from Jest mutation scores.
- Preserve raw logs and record AI assistance.

## Decisions still to specify
- Response bodies and HTTP status codes.
- Timestamp format and invalid-date handling.
- Missing, malformed, and unexpected inputs.
- Validation precedence.
- Unknown booking IDs and repeated cancellation.
- Fixture reset procedure.