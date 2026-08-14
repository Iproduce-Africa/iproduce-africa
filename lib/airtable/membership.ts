import "server-only";

import { getMissingEnvNames, readTrimmedEnv } from "@/lib/env";
import type { MembershipApplicationValues } from "@/schemas/community";

const AIRTABLE_API_URL = "https://api.airtable.com/v0";
const REQUEST_TIMEOUT_MS = 8_000;

type AirtableRecordFields = Record<string, string>;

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

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(
      `${AIRTABLE_API_URL}/${encodeURIComponent(baseId)}/${encodeURIComponent(tableName)}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${pat}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fields }),
        signal: controller.signal,
      },
    );

    const responseBody = (await response.json().catch(() => null)) as
      | ({ id?: unknown } & AirtableErrorResponse)
      | null;

    if (!response.ok || typeof responseBody?.id !== "string") {
      const errorType =
        typeof responseBody?.error?.type === "string"
          ? responseBody.error.type
          : "unknown_error";
      const errorMessage =
        typeof responseBody?.error?.message === "string"
          ? responseBody.error.message.trim().slice(0, 500)
          : "No additional error message was returned.";
      throw new Error(
        `Airtable returned HTTP ${response.status} (${errorType}): ${errorMessage}`,
      );
    }
  } finally {
    clearTimeout(timeout);
  }
}
