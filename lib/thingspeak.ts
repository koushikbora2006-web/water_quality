import "server-only";

const THINGSPEAK_BASE_URL = "https://api.thingspeak.com";
const REQUEST_TIMEOUT_MS = 8_000;
const HISTORY_RESULTS_LIMIT = 8000;

export const FIELD_MAP = {
  level: "field1",
  airTemp: "field2",
  humidity: "field3",
  waterTemp: "field4",
  motor: "field5",
  inflow: "field6",
  usage: "field7",
  mode: "field8",
} as const;

export type ThingSpeakFieldKey = keyof typeof FIELD_MAP;

export interface ThingSpeakEntry {
  entryId?: number;
  createdAt: Date;
  level?: number;
  airTemp?: number;
  humidity?: number;
  waterTemp?: number;
  motor?: number;
  inflow?: number;
  usage?: number;
  mode?: number;
}

export type ThingSpeakErrorCode =
  | "MISSING_CONFIG"
  | "INVALID_ARGUMENT"
  | "TIMEOUT"
  | "NETWORK_ERROR"
  | "HTTP_ERROR"
  | "INVALID_RESPONSE";

export class ThingSpeakError extends Error {
  readonly code: ThingSpeakErrorCode;
  readonly status?: number;

  constructor(
    message: string,
    options: {
      code: ThingSpeakErrorCode;
      status?: number;
      cause?: unknown;
    }
  ) {
    super(message, { cause: options.cause });
    this.name = "ThingSpeakError";
    this.code = options.code;
    this.status = options.status;
  }
}

interface RawThingSpeakFeed {
  created_at?: unknown;
  entry_id?: unknown;
  field1?: unknown;
  field2?: unknown;
  field3?: unknown;
  field4?: unknown;
  field5?: unknown;
  field6?: unknown;
  field7?: unknown;
  field8?: unknown;
}

interface RawThingSpeakHistoryResponse {
  feeds?: unknown;
}

function getReadConfig(): { channelId: string; readKey: string } {
  const channelId = process.env.THINGSPEAK_CHANNEL_ID?.trim();
  const readKey = process.env.THINGSPEAK_READ_KEY?.trim();

  if (!channelId || !readKey) {
    throw new ThingSpeakError(
      "Missing ThingSpeak configuration: THINGSPEAK_CHANNEL_ID and THINGSPEAK_READ_KEY must be set",
      { code: "MISSING_CONFIG" }
    );
  }

  return { channelId, readKey };
}

function parseNumericField(raw: unknown): number | undefined {
  if (raw === null || raw === undefined) {
    return undefined;
  }
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? raw : undefined;
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed === "") {
      return undefined;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function parseCreatedAt(raw: unknown): Date {
  if (typeof raw !== "string" || raw.trim() === "") {
    throw new ThingSpeakError("ThingSpeak entry is missing created_at", {
      code: "INVALID_RESPONSE",
    });
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    throw new ThingSpeakError(`Invalid created_at timestamp: ${raw}`, {
      code: "INVALID_RESPONSE",
    });
  }

  return parsed;
}

function parseFeed(raw: unknown): ThingSpeakEntry {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new ThingSpeakError("Invalid ThingSpeak feed payload", {
      code: "INVALID_RESPONSE",
    });
  }

  const feed = raw as RawThingSpeakFeed;

  return {
    entryId: parseNumericField(feed.entry_id),
    createdAt: parseCreatedAt(feed.created_at),
    level: parseNumericField(feed[FIELD_MAP.level]),
    airTemp: parseNumericField(feed[FIELD_MAP.airTemp]),
    humidity: parseNumericField(feed[FIELD_MAP.humidity]),
    waterTemp: parseNumericField(feed[FIELD_MAP.waterTemp]),
    motor: parseNumericField(feed[FIELD_MAP.motor]),
    inflow: parseNumericField(feed[FIELD_MAP.inflow]),
    usage: parseNumericField(feed[FIELD_MAP.usage]),
    mode: parseNumericField(feed[FIELD_MAP.mode]),
  };
}

async function fetchThingSpeakJson(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new ThingSpeakError(
        `ThingSpeak request failed with HTTP ${response.status}`,
        { code: "HTTP_ERROR", status: response.status }
      );
    }

    try {
      return (await response.json()) as unknown;
    } catch (parseError) {
      throw new ThingSpeakError("Failed to parse ThingSpeak JSON response", {
        code: "INVALID_RESPONSE",
        cause: parseError,
      });
    }
  } catch (error) {
    if (error instanceof ThingSpeakError) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new ThingSpeakError(
        `ThingSpeak request timed out after ${REQUEST_TIMEOUT_MS}ms`,
        { code: "TIMEOUT", cause: error }
      );
    }
    throw new ThingSpeakError("Network error while contacting ThingSpeak", {
      code: "NETWORK_ERROR",
      cause: error,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchLatest(): Promise<ThingSpeakEntry> {
  const { channelId, readKey } = getReadConfig();
  const url = new URL(
    `/channels/${encodeURIComponent(channelId)}/feeds/last.json`,
    THINGSPEAK_BASE_URL
  );
  url.searchParams.set("api_key", readKey);

  const payload = await fetchThingSpeakJson(url.toString());
  return parseFeed(payload);
}

export async function fetchHistory(days: number): Promise<ThingSpeakEntry[]> {
  if (!Number.isFinite(days) || days <= 0) {
    throw new ThingSpeakError("days must be a positive finite number", {
      code: "INVALID_ARGUMENT",
    });
  }

  const { channelId, readKey } = getReadConfig();
  const url = new URL(
    `/channels/${encodeURIComponent(channelId)}/feeds.json`,
    THINGSPEAK_BASE_URL
  );
  url.searchParams.set("api_key", readKey);
  url.searchParams.set("days", String(days));
  url.searchParams.set("results", String(HISTORY_RESULTS_LIMIT));

  const payload = await fetchThingSpeakJson(url.toString());
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    throw new ThingSpeakError("Invalid ThingSpeak history response", {
      code: "INVALID_RESPONSE",
    });
  }

  const { feeds } = payload as RawThingSpeakHistoryResponse;
  if (!Array.isArray(feeds)) {
    throw new ThingSpeakError("ThingSpeak history response is missing feeds array", {
      code: "INVALID_RESPONSE",
    });
  }

  return feeds.map((feed) => parseFeed(feed));
}
