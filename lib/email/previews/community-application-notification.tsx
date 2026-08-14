import { CommunityApplicationNotificationTemplate } from "@/lib/email/templates/community-application-notification";

const fixture = {
  fullName: "Amina Yusuf",
  email: "amina@example.com",
  phone: "+2348012345678",
  country: "NG",
  countryLabel: "Nigeria",
  state: "Kaduna",
  category: "Farmers",
  categoryDescription: "",
  source: "page" as const,
  submittedAt: new Date("2026-06-24T10:00:00.000Z"),
  sourcePath: "/community#membership-application",
};

export default function CommunityApplicationNotificationPreview() {
  return <CommunityApplicationNotificationTemplate input={fixture} />;
}
