import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createAirtableRecord: vi.fn(),
  sendEmails: vi.fn(),
  fetchSiteSettings: vi.fn(),
  checkRateLimit: vi.fn(),
}));

vi.mock("@/lib/airtable/membership", () => ({
  createMembershipAirtableRecord: mocks.createAirtableRecord,
}));
vi.mock("@/lib/email/community", () => ({
  sendCommunityApplicationEmails: mocks.sendEmails,
}));
vi.mock("@/lib/sanity/fetch/site-settings", () => ({
  fetchSiteSettings: mocks.fetchSiteSettings,
}));
vi.mock("@/lib/rate-limit", () => ({
  checkPublicFormRateLimit: mocks.checkRateLimit,
  getClientIp: () => "127.0.0.1",
}));

import { POST } from "@/app/api/community/application/route";

const validApplication = {
  fullName: "Amina Yusuf",
  phone: "+2348012345678",
  email: "",
  country: "NG",
  state: "Kaduna",
  category: "Farmers",
  categoryDescription: "",
  source: "page",
  hpField: "",
  turnstileToken: "",
};

describe("POST /api/community/application", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "forms@example.com");
    vi.stubEnv("COMMUNITY_TO_EMAIL", "team@example.com");
    vi.stubEnv("AIRTABLE_PAT", "pat_test");
    vi.stubEnv("AIRTABLE_BASE_ID", "app_test");
    vi.stubEnv("AIRTABLE_TABLE_NAME", "Registrations");
    mocks.checkRateLimit.mockResolvedValue({ allowed: true });
    mocks.createAirtableRecord.mockResolvedValue(undefined);
    mocks.sendEmails.mockResolvedValue({ sent: true });
    mocks.fetchSiteSettings.mockResolvedValue({
      communityChannels: { whatsapp: "", telegram: "" },
    });
  });

  it("writes Airtable before Resend and returns a safe success payload", async () => {
    const response = await POST(
      new Request("http://localhost/api/community/application", {
        method: "POST",
        body: JSON.stringify(validApplication),
        headers: { "Content-Type": "application/json" },
      }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      success: true,
      communityChannels: {},
    });
    expect(mocks.createAirtableRecord).toHaveBeenCalledOnce();
    expect(mocks.sendEmails).toHaveBeenCalledOnce();
    expect(mocks.sendEmails.mock.calls[0][0]).toMatchObject({
      countryLabel: "Nigeria",
    });
    expect(mocks.createAirtableRecord.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.sendEmails.mock.invocationCallOrder[0],
    );
  });

  it("returns the generic delivery error and skips Resend when Airtable fails", async () => {
    mocks.createAirtableRecord.mockRejectedValueOnce(
      new Error("Airtable returned HTTP 500."),
    );

    const response = await POST(
      new Request("http://localhost/api/community/application", {
        method: "POST",
        body: JSON.stringify(validApplication),
        headers: { "Content-Type": "application/json" },
      }),
    );

    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({
      error: expect.stringContaining("couldn't send"),
    });
    expect(mocks.sendEmails).not.toHaveBeenCalled();
  });
});
