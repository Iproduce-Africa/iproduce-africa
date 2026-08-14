import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  sendEmail: vi.fn(),
  sendEmailQuietly: vi.fn(),
}));

vi.mock("@/lib/email/send", () => ({
  sendEmail: mocks.sendEmail,
  sendEmailQuietly: mocks.sendEmailQuietly,
}));

import { sendCommunityApplicationEmails } from "@/lib/email/community";

const input = {
  fullName: "Amina Yusuf",
  phone: "+2348012345678",
  email: "",
  country: "NG",
  countryLabel: "Nigeria",
  state: "Kaduna",
  category: "Farmers",
  categoryDescription: "",
  source: "page" as const,
  sourcePath: "/community#membership-application",
  submittedAt: new Date("2026-08-13T10:00:00.000Z"),
};

describe("sendCommunityApplicationEmails", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("COMMUNITY_TO_EMAIL", "team@example.com");
    mocks.sendEmail.mockResolvedValue({ sent: true });
    mocks.sendEmailQuietly.mockResolvedValue(undefined);
  });

  it("sends only the internal notification without email", async () => {
    await sendCommunityApplicationEmails(input);

    expect(mocks.sendEmail).toHaveBeenCalledOnce();
    expect(mocks.sendEmail.mock.calls[0][0]).not.toHaveProperty("replyTo");
    expect(mocks.sendEmailQuietly).not.toHaveBeenCalled();
  });

  it("adds replyTo and sends a receipt when email is supplied", async () => {
    await sendCommunityApplicationEmails({
      ...input,
      email: "amina@example.com",
    });

    expect(mocks.sendEmail.mock.calls[0][0]).toMatchObject({
      replyTo: "amina@example.com",
    });
    expect(mocks.sendEmailQuietly).toHaveBeenCalledOnce();
    expect(mocks.sendEmailQuietly.mock.calls[0][0]).toMatchObject({
      to: "amina@example.com",
    });
  });
});
