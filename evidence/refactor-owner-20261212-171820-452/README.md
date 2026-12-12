# Safe refactoring: shared booking ownership middleware

Before revision: 94c3571.

Extract the duplicated booking lookup and owner checks from GET /bookings/:id and POST /bookings/:id/cancel into requireOwnedBooking inside createApp. Each application instance retains its own booking store.

Preserved order: requireUser returns 401 for invalid identity; the shared middleware returns 404 for a missing booking and 403 for a foreign booking. Cancellation then checks ALREADY_CANCELLED before changing status.

Windows validation: before 15 suites / 135 tests passed; after 15 suites / 135 tests passed. All existing root test files are unchanged from 94c3571. Logs and the implementation diff are retained in this directory.

This is a behavior-preserving refactoring supported by the existing regression suite, not a new feature or a historical Red/Green cycle. Passing tests do not prove equivalence for every possible input. No performance improvement is claimed.

The original mutation measurements precede this refactoring and remain associated with their recorded implementation. Their scores are not measurements of the refactored source.

ChatGPT assisted with the extraction and review; the student executed the preserved Windows before/after runs.