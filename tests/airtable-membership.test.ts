import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  createMembershipAirtableRecord,
  hasRecentMembershipDuplicate,
} from "@/lib/airtable/membership";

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

  it("finds a recent duplicate using normalized phone and name values", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            records: [
              {
                fields: {
                  "Full Name": "Amina-Yusuf",
                  "Phone Number": "+234 801 234 5678",
                  "Submitted At": "2026-08-13T10:00:00.000Z",
                },
              },
            ],
          }),
          { status: 200 },
        ),
      ),
    );

    await expect(
      hasRecentMembershipDuplicate({
        fullName: "  Amina Yusuf ",
        phone: "+2348012345678",
        now: new Date("2026-08-14T10:00:00.000Z"),
      }),
    ).resolves.toBe(true);

    const [url, init] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit];
    expect(url).toContain("pageSize=100");
    expect(url).toContain("fields%5B%5D=Full+Name");
    expect(url).toContain("sort%5B0%5D%5Bfield%5D=Submitted+At");
    expect(url).toContain("sort%5B0%5D%5Bdirection%5D=desc");
    expect(init.headers).toMatchObject({ Authorization: "Bearer pat-test" });
  });

  it("stops scanning at the first record older than the lookback window", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            records: [
              {
                fields: {
                  "Full Name": "Bola Yusuf",
                  "Phone Number": "+2348099999999",
                  "Submitted At": "2026-08-13T10:00:00.000Z",
                },
              },
              {
                fields: {
                  "Full Name": "Amina Yusuf",
                  "Phone Number": "+2348012345678",
                  "Submitted At": "2026-06-01T10:00:00.000Z",
                },
              },
            ],
            offset: "next-page",
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValue(
        new Response(JSON.stringify({ records: [] }), { status: 200 }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      hasRecentMembershipDuplicate({
        fullName: "Amina Yusuf",
        phone: "+2348012345678",
        now: new Date("2026-08-14T10:00:00.000Z"),
      }),
    ).resolves.toBe(false);

    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("does not treat an old or different application as a duplicate", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            records: [
              {
                fields: {
                  "Full Name": "Amina Yusuf",
                  "Phone Number": "+2348012345678",
                  "Submitted At": "2026-07-01T10:00:00.000Z",
                },
              },
              {
                fields: {
                  "Full Name": "Bola Yusuf",
                  "Phone Number": "+2348012345678",
                  "Submitted At": "2026-08-13T10:00:00.000Z",
                },
              },
            ],
          }),
          { status: 200 },
        ),
      ),
    );

    await expect(
      hasRecentMembershipDuplicate({
        fullName: "Amina Yusuf",
        phone: "+2348012345678",
        now: new Date("2026-08-14T10:00:00.000Z"),
      }),
    ).resolves.toBe(false);
  });

  it("continues through Airtable pagination when no match is on the first page", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              records: [],
              offset: "next-page",
            }),
            { status: 200 },
          ),
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              records: [
                {
                  fields: {
                    "Full Name": "Amina Yusuf",
                    "Phone Number": "+2348012345678",
                    "Submitted At": "2026-08-13T10:00:00.000Z",
                  },
                },
              ],
            }),
            { status: 200 },
          ),
        ),
    );

    await expect(
      hasRecentMembershipDuplicate({
        ...input,
        now: new Date("2026-08-14T10:00:00.000Z"),
      }),
    ).resolves.toBe(true);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(String(vi.mocked(fetch).mock.calls[1]?.[0])).toContain(
      "offset=next-page",
    );
  });

  it("surfaces Airtable read failures safely", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              type: "AUTHENTICATION_REQUIRED",
              message: "Bad token",
            },
          }),
          { status: 500 },
        ),
      ),
    );

    await expect(hasRecentMembershipDuplicate({ ...input })).rejects.toThrow(
      "Airtable returned HTTP 500 (AUTHENTICATION_REQUIRED): Bad token",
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

  it("preserves the recorded single-select option mismatch in the server-side failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              type: "INVALID_MULTIPLE_CHOICE_OPTIONS",
              message:
                'Insufficient permissions to create new select option "Farmers"',
            },
          }),
          { status: 422 },
        ),
      ),
    );

    await expect(createMembershipAirtableRecord(input)).rejects.toThrow(
      'Airtable returned HTTP 422 (INVALID_MULTIPLE_CHOICE_OPTIONS): Insufficient permissions to create new select option "Farmers"',
    );
  });
});
