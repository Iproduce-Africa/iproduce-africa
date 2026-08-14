import { countryOptions } from "@/content/countries";
import { createMembershipAirtableRecord } from "@/lib/airtable/membership";
import { handlePublicFormPost } from "@/lib/api/public-form-post";
import { fetchSiteSettings } from "@/lib/sanity/fetch/site-settings";
import { communityApplicationSubmitSchema } from "@/schemas/community";

function cleanCommunityLink(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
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
      const { sendCommunityApplicationEmails } =
        await import("@/lib/email/community");
      const sourcePath =
        data.source === "page"
          ? "/community#membership-application"
          : "/community (membership dialog)";

      const submittedAt = new Date();
      const countryLabel =
        countryOptions.find((option) => option.value === data.country)?.label ??
        data.country;

      await createMembershipAirtableRecord({
        ...data,
        submittedAt,
        countryLabel,
      });

      await sendCommunityApplicationEmails({
        ...data,
        countryLabel,
        submittedAt,
        sourcePath,
      });

      let communityChannels: { whatsapp?: string; telegram?: string } = {};
      try {
        const configuredChannels = (await fetchSiteSettings())
          .communityChannels;
        communityChannels = {
          whatsapp: cleanCommunityLink(configuredChannels.whatsapp),
          telegram: cleanCommunityLink(configuredChannels.telegram),
        };
      } catch (error) {
        console.error("Membership community links could not be loaded:", error);
      }

      return { communityChannels };
    },
  });
}
