const baseUrl = process.env.OPENTOSYNC_BASE_URL || "https://opentosync.com";
const apiKey = process.env.OPENTOSYNC_API_KEY || "";
const bookingUsername = process.env.OPENTOSYNC_BOOKING_USERNAME || "";
const bookingSlug = process.env.OPENTOSYNC_BOOKING_SLUG || "";
const timezone = process.env.OPENTOSYNC_TIMEZONE || "UTC";

function requireEnv(name, value) {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

async function request(path, { method = "GET", headers = {}, body } = {}) {
  const response = await fetch(new URL(path, baseUrl), {
    method,
    headers,
    body,
  });

  const text = await response.text();
  let parsed;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}\n${JSON.stringify(parsed, null, 2)}`);
  }

  return parsed;
}

function hostHeaders() {
  return {
    "Content-Type": "application/json",
    "X-API-Key": requireEnv("OPENTOSYNC_API_KEY", apiKey),
  };
}

async function listBookingLinks() {
  const result = await request("/api/v1/booking-links", {
    headers: {
      "X-API-Key": requireEnv("OPENTOSYNC_API_KEY", apiKey),
    },
  });
  console.log(JSON.stringify(result, null, 2));
}

async function createBookingLink() {
  const payload = {
    name: process.env.OPENTOSYNC_LINK_NAME || "30-min intro",
    slug: process.env.OPENTOSYNC_LINK_SLUG || "intro",
    duration_minutes: Number(process.env.OPENTOSYNC_LINK_DURATION_MINUTES || "30"),
    generate_meet_link: false,
    generate_zoom_link: false,
    generate_teams_link: false,
  };

  const result = await request("/api/v1/booking-links", {
    method: "POST",
    headers: hostHeaders(),
    body: JSON.stringify(payload),
  });
  console.log(JSON.stringify(result, null, 2));
}

async function getAvailability() {
  requireEnv("OPENTOSYNC_BOOKING_USERNAME", bookingUsername);
  requireEnv("OPENTOSYNC_BOOKING_SLUG", bookingSlug);
  requireEnv("OPENTOSYNC_TIMEZONE", timezone);

  const startDate = process.env.OPENTOSYNC_START_DATE || new Date().toISOString().slice(0, 10);
  const endDate = process.env.OPENTOSYNC_END_DATE || startDate;
  const params = new URLSearchParams({
    start_date: startDate,
    end_date: endDate,
    timezone,
  });

  const result = await request(
    `/api/v1/public/booking/${bookingUsername}/${bookingSlug}/availability?${params.toString()}`
  );
  console.log(JSON.stringify(result, null, 2));
}

async function createBooking() {
  requireEnv("OPENTOSYNC_BOOKING_USERNAME", bookingUsername);
  requireEnv("OPENTOSYNC_BOOKING_SLUG", bookingSlug);
  requireEnv("OPENTOSYNC_TIMEZONE", timezone);

  const payload = {
    start_time: requireEnv("OPENTOSYNC_START_TIME", process.env.OPENTOSYNC_START_TIME || ""),
    end_time: requireEnv("OPENTOSYNC_END_TIME", process.env.OPENTOSYNC_END_TIME || ""),
    attendee_name: requireEnv("OPENTOSYNC_ATTENDEE_NAME", process.env.OPENTOSYNC_ATTENDEE_NAME || ""),
    attendee_email: requireEnv("OPENTOSYNC_ATTENDEE_EMAIL", process.env.OPENTOSYNC_ATTENDEE_EMAIL || ""),
    timezone,
  };

  const result = await request(`/api/v1/public/booking/${bookingUsername}/${bookingSlug}/book`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  console.log(JSON.stringify(result, null, 2));
}

async function chat() {
  requireEnv("OPENTOSYNC_BOOKING_USERNAME", bookingUsername);
  requireEnv("OPENTOSYNC_BOOKING_SLUG", bookingSlug);

  const payload = {
    message: process.env.OPENTOSYNC_CHAT_MESSAGE || "Find me a slot next Tuesday after 3pm",
    context: {
      booking_username: bookingUsername,
      booking_slug: bookingSlug,
      timezone,
    },
  };

  const result = await request("/api/v1/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  console.log(JSON.stringify(result, null, 2));
}

const commands = {
  "list-booking-links": listBookingLinks,
  "create-booking-link": createBookingLink,
  "get-availability": getAvailability,
  "create-booking": createBooking,
  chat,
};

const command = process.argv[2];

if (!command || !(command in commands)) {
  console.error(`Usage: node opentosync.mjs <${Object.keys(commands).join("|")}>`);
  process.exit(1);
}

commands[command]().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
