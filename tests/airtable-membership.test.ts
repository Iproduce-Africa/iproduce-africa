import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createMembershipAirtableRecord } from "@/lib/airtable/membership";

const input = {
  fullName: "Amina Yusuf",
  phone: "+2348012345678",
  email: "amina@example.com",
  country: "NG",
  countryLabel: "Nigeria",
  state: "Kaduna",
  category: "other",
  categoryDescription: "Agricultural researcher",
  source: "page" as const,
  submittedAt: new Date("2026-08-13T10:00:00.000Z"),
};

describe("createMembershipAirtableRecord", () => {
  beforeEach(() => {
    vi.stubEnv("AIRTABLE_PAT", "pat-test");
    vi.stubEnv("AIRTABLE_BASE_ID", "app-test");
    vi.stubEnv("AIRTABLE_TABLE_NAME", "Registrations");
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ id: "rec-test" }), { status: 200 }),
        ),
    );
  });

  it("writes the canonical registration fields without exposing the token in the body", async () => {
    await createMembershipAirtableRecord(input);

    expect(fetch).toHaveBeenCalledOnce();
    const [url, init] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.airtable.com/v0/app-test/Registrations");
    expect(init.headers).toMatchObject({ Authorization: "Bearer pat-test" });
    expect(JSON.parse(String(init.body))).toEqual({
      fields: {
        "Full Name": "Amina Yusuf",
        "Phone Number": "+2348012345678",
        Email: "amina@example.com",
        Country: "Nigeria",
        State: "Kaduna",
        Category: "Other",
        "Category Description": "Agricultural researcher",
        "Form Source": "Page",
        "Submitted At": "2026-08-13T10:00:00.000Z",
      },
    });
    expect(String(init.body)).not.toContain("pat-test");
  });

  it("omits optional email and non-Nigerian state", async () => {
    await createMembershipAirtableRecord({
      ...input,
      email: "",
      country: "GH",
      countryLabel: "Ghana",
      state: "",
      category: "Farmers",
      categoryDescription: "",
      source: "dialog",
    });

    const [, init] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({
      fields: {
        "Full Name": "Amina Yusuf",
        "Phone Number": "+2348012345678",
        Country: "Ghana",
        Category: "Farmers",
        "Form Source": "Dialog",
        "Submitted At": "2026-08-13T10:00:00.000Z",
      },
    });
  });

  it("throws on an Airtable failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: { type: "AUTHENTICATION_REQUIRED", message: "Bad token" },
          }),
          { status: 500 },
        ),
      ),
    );
    await expect(createMembershipAirtableRecord(input)).rejects.toThrow(
      "Airtable returned HTTP 500 (AUTHENTICATION_REQUIRED): Bad token",
    );
  });

  it("throws when Airtable does not return a record", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "invalid request" }), {
          status: 200,
        }),
      ),
    );

    await expect(createMembershipAirtableRecord(input)).rejects.toThrow(
      "Airtable returned HTTP 200 (unknown_error): No additional error message was returned.",
    );
  });

  it("includes Airtable's safe field error in the server-side failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              type: "INVALID_VALUE_FOR_COLUMN",
              message: "Category: invalid single select option",
            },
          }),
          { status: 422 },
        ),
      ),
    );

    await expect(createMembershipAirtableRecord(input)).rejects.toThrow(
      "Airtable returned HTTP 422 (INVALID_VALUE_FOR_COLUMN): Category: invalid single select option",
    );
  });
});
