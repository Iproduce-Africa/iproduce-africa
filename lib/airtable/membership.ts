import "server-only";

import { getMissingEnvNames, readTrimmedEnv } from "@/lib/env";
import type { MembershipApplicationValues } from "@/schemas/community";

const AIRTABLE_API_URL = "https://api.airtable.com/v0";
const REQUEST_TIMEOUT_MS = 8_000;
export const MEMBERSHIP_DUPLICATE_LOOKBACK_DAYS = 30;
const MEMBERSHIP_DUPLICATE_LOOKBACK_MS =
  MEMBERSHIP_DUPLICATE_LOOKBACK_DAYS * 24 * 60 * 60 * 1_000;

type AirtableRecordFields = Record<string, string>;

type AirtableListRecord = {
  fields?: Record<string, unknown>;
};

type AirtableListResponse = {
  records?: unknown;
  offset?: unknown;
};

type AirtableErrorResponse = {
  error?: {
    type?: unknown;
    message?: unknown;
  };
};

export type MembershipAirtableInput = MembershipApplicationValues & {
  source: "page" | "dialog";
  submittedAt: Date;
  countryLabel: string;
};

export type MembershipDuplicateLookupInput = Pick<
  MembershipApplicationValues,
  "fullName" | "phone"
> & {
  now?: Date;
};

function getAirtableConfig() {
  const missing = getMissingEnvNames([
    "AIRTABLE_PAT",
    "AIRTABLE_BASE_ID",
    "AIRTABLE_TABLE_NAME",
  ]);
  if (missing.length > 0) {
    throw new Error(
      `Missing Airtable environment variable(s): ${missing.join(", ")}`,
    );
  }

  return {
    pat: readTrimmedEnv("AIRTABLE_PAT")!,
    baseId: readTrimmedEnv("AIRTABLE_BASE_ID")!,
    tableName: readTrimmedEnv("AIRTABLE_TABLE_NAME")!,
  };
}

export function normalizeMembershipIdentity(value: string) {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function normalizeMembershipPhone(value: string) {
  return value.replace(/\D/g, "");
}

function getAirtableErrorMessage(
  status: number,
  responseBody: AirtableErrorResponse | null,
) {
  const errorType =
    typeof responseBody?.error?.type === "string"
      ? responseBody.error.type
      : "unknown_error";
  const errorMessage =
    typeof responseBody?.error?.message === "string"
      ? responseBody.error.message.trim().slice(0, 500)
      : "No additional error message was returned.";

  return `Airtable returned HTTP ${status} (${errorType}): ${errorMessage}`;
}

async function requestAirtable(
  url: string,
  init: RequestInit,
): Promise<{ response: Response; body: unknown }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const body = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        getAirtableErrorMessage(
          response.status,
          body as AirtableErrorResponse | null,
        ),
      );
    }

    return { response, body };
  } finally {
    clearTimeout(timeout);
  }
}

function getStringField(fields: Record<string, unknown>, name: string) {
  const value = fields[name];
  return typeof value === "string" ? value : "";
}

function classifyMembershipRecord(
  record: AirtableListRecord,
  input: MembershipDuplicateLookupInput,
  cutoff: number,
  now: Date,
): "match" | "skip" | "older-than-window" {
  if (
    !record ||
    typeof record !== "object" ||
    !record.fields ||
    typeof record.fields !== "object"
  ) {
    return "skip";
  }

  const submittedAtValue = getStringField(record.fields, "Submitted At");
  const submittedAt = new Date(submittedAtValue);
  if (!submittedAtValue || Number.isNaN(submittedAt.getTime())) return "skip";

  // Records arrive newest first, so the first one before the cutoff means
  // every remaining record is older too and the scan can stop there.
  if (submittedAt.getTime() < cutoff) return "older-than-window";
  if (submittedAt.getTime() > now.getTime()) return "skip";

  const matches =
    normalizeMembershipPhone(getStringField(record.fields, "Phone Number")) ===
      normalizeMembershipPhone(input.phone) &&
    normalizeMembershipIdentity(getStringField(record.fields, "Full Name")) ===
      normalizeMembershipIdentity(input.fullName);

  return matches ? "match" : "skip";
}

export async function hasRecentMembershipDuplicate(
  input: MembershipDuplicateLookupInput,
): Promise<boolean> {
  const { pat, baseId, tableName } = getAirtableConfig();
  const now = input.now ?? new Date();
  const cutoff = now.getTime() - MEMBERSHIP_DUPLICATE_LOOKBACK_MS;
  let offset: string | undefined;
  const seenOffsets = new Set<string>();

  do {
    const url = new URL(
      `${AIRTABLE_API_URL}/${encodeURIComponent(baseId)}/${encodeURIComponent(tableName)}`,
    );
    url.searchParams.set("pageSize", "100");
    url.searchParams.append("fields[]", "Full Name");
    url.searchParams.append("fields[]", "Phone Number");
    url.searchParams.append("fields[]", "Submitted At");
    url.searchParams.set("sort[0][field]", "Submitted At");
    url.searchParams.set("sort[0][direction]", "desc");
    if (offset) url.searchParams.set("offset", offset);

    const { response, body } = await requestAirtable(url.toString(), {
      headers: { Authorization: `Bearer ${pat}` },
    });
    const responseBody = body as AirtableListResponse | null;
    if (!Array.isArray(responseBody?.records)) {
      throw new Error(getAirtableErrorMessage(response.status, null));
    }
    const records = responseBody.records as AirtableListRecord[];

    for (const record of records) {
      const verdict = classifyMembershipRecord(record, input, cutoff, now);
      if (verdict === "match") return true;
      if (verdict === "older-than-window") return false;
    }

    const nextOffset =
      typeof responseBody?.offset === "string"
        ? responseBody.offset
        : undefined;
    if (!nextOffset || seenOffsets.has(nextOffset)) return false;
    seenOffsets.add(nextOffset);
    offset = nextOffset;
  } while (offset);

  return false;
}

export async function createMembershipAirtableRecord(
  input: MembershipAirtableInput,
): Promise<void> {
  const { pat, baseId, tableName } = getAirtableConfig();
  const fields: AirtableRecordFields = {
    "Full Name": input.fullName,
    "Phone Number": input.phone,
    Country: input.countryLabel,
    Category: input.category === "other" ? "Other" : input.category,
    "Form Source": input.source === "page" ? "Page" : "Dialog",
    "Submitted At": input.submittedAt.toISOString(),
  };

  if (input.email) fields.Email = input.email;
  if (input.country === "NG" && input.state) fields.State = input.state;
  if (input.category === "other" && input.categoryDescription) {
    fields["Category Description"] = input.categoryDescription;
  }

  const { response, body } = await requestAirtable(
    `${AIRTABLE_API_URL}/${encodeURIComponent(baseId)}/${encodeURIComponent(tableName)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${pat}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fields }),
    },
  );
  const responseBody = body as
    | ({ id?: unknown } & AirtableErrorResponse)
    | null;

  if (typeof responseBody?.id !== "string") {
    throw new Error(
      getAirtableErrorMessage(
        response.status,
        responseBody as AirtableErrorResponse | null,
      ),
    );
  }
}
