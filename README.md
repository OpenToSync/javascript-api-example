# OpenToSync JavaScript API Example

Runnable Node.js examples for the OpenToSync REST API.

## Requirements

- Node.js 20+ so the built-in `fetch` API is available
- An OpenToSync API key for host-side routes

## Environment

```bash
export OPENTOSYNC_BASE_URL="https://opentosync.com"
export OPENTOSYNC_API_KEY="your_api_key"
export OPENTOSYNC_BOOKING_USERNAME="your_username"
export OPENTOSYNC_BOOKING_SLUG="intro"
export OPENTOSYNC_TIMEZONE="America/New_York"
```

## Working Commands

List host booking links:

```bash
npm run list-booking-links
```

Create a host booking link:

```bash
OPENTOSYNC_LINK_NAME="30-min intro" \
OPENTOSYNC_LINK_SLUG="intro" \
OPENTOSYNC_LINK_DURATION_MINUTES="30" \
npm run create-booking-link
```

Fetch public availability:

```bash
OPENTOSYNC_START_DATE="2026-04-21" \
OPENTOSYNC_END_DATE="2026-04-23" \
npm run get-availability
```

Create a public booking:

```bash
OPENTOSYNC_START_TIME="2026-04-22T15:00:00Z" \
OPENTOSYNC_END_TIME="2026-04-22T15:30:00Z" \
OPENTOSYNC_ATTENDEE_NAME="Jane Doe" \
OPENTOSYNC_ATTENDEE_EMAIL="jane@example.com" \
npm run create-booking
```

Chat against a public booking link:

```bash
OPENTOSYNC_CHAT_MESSAGE="Find me a slot next Tuesday after 3pm" \
npm run chat
```

## Notes

- Host-side routes use `X-API-Key`.
- Public routes require `OPENTOSYNC_BOOKING_USERNAME`, `OPENTOSYNC_BOOKING_SLUG`, and `OPENTOSYNC_TIMEZONE`.
- The chat example prints raw JSON so it is easy to lift into your own application code.
