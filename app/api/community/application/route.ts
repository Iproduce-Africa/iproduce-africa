import { countryOptions } from "@/content/countries";
import {
  createMembershipAirtableRecord,
  hasRecentMembershipDuplicate,
} from "@/lib/airtable/membership";
import { handlePublicFormPost } from "@/lib/api/public-form-post";
import { withMembershipDuplicateLock } from "@/lib/membership/duplicate-lock";
import { fetchSiteSettings } from "@/lib/sanity/fetch/site-settings";
import { communityApplicationSubmitSchema } from "@/schemas/community";

function cleanCommunityLink(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

async function getCommunityChannels() {
  try {
    const configuredChannels = (await fetchSiteSettings()).communityChannels;
    return {
      whatsapp: cleanCommunityLink(configuredChannels.whatsapp),
      telegram: cleanCommunityLink(configuredChannels.telegram),
    };
  } catch (error) {
    console.error("Membership community links could not be loaded:", error);
    return {};
  }
}

export async function POST(request: Request) {
  return handlePublicFormPost({
    request,
    schema: communityApplicationSubmitSchema,
    requiredEnvNames: [
      "RESEND_API_KEY",
      "EMAIL_FROM",
      "COMMUNITY_TO_EMAIL",
      "AIRTABLE_PAT",
      "AIRTABLE_BASE_ID",
      "AIRTABLE_TABLE_NAME",
    ],
    rateLimitRoute: "community-application",
    skipTurnstile: true,
    handler: async (data) => {
      const sourcePath =
        data.source === "page"
          ? "/community#membership-application"
          : "/community (membership dialog)";

      const application = await withMembershipDuplicateLock(
        { fullName: data.fullName, phone: data.phone },
        async () => {
          const submittedAt = new Date();
          const countryLabel =
            countryOptions.find((option) => option.value === data.country)
              ?.label ?? data.country;

          const duplicate = await hasRecentMembershipDuplicate({
            fullName: data.fullName,
            phone: data.phone,
            now: submittedAt,
          });

          if (duplicate) return { duplicate: true as const };

          await createMembershipAirtableRecord({
            ...data,
            submittedAt,
            countryLabel,
          });

          return { duplicate: false as const, submittedAt, countryLabel };
        },
      );

      if (application.duplicate) {
        return {
          duplicate: true,
          communityChannels: await getCommunityChannels(),
        };
      }

      const { sendCommunityApplicationEmails } =
        await import("@/lib/email/community");
      await sendCommunityApplicationEmails({
        ...data,
        countryLabel: application.countryLabel,
        submittedAt: application.submittedAt,
        sourcePath,
      });

      return { communityChannels: await getCommunityChannels() };
    },
  });
}
