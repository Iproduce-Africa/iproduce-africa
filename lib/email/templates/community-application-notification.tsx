import { Text } from "@react-email/components";

import { EmailActionButton } from "@/lib/email/components/email-action-button";
import { EmailDetailSection } from "@/lib/email/components/email-detail-section";
import { EmailBody, EmailShell } from "@/lib/email/components/email-shell";
import { EmailSignOff } from "@/lib/email/components/email-sign-off";
import { formatSubmittedAt } from "@/lib/email/format-submitted-at";
import { renderEmailTemplate } from "@/lib/email/render";
import { getEmailSiteUrl } from "@/lib/email/site-url";
import {
  emailInternalClasses,
  emailInternalType,
  emailSubscriberClasses,
  emailSubscriberType,
} from "@/lib/email/styles";
import type { MembershipApplicationValues } from "@/schemas/community";

export type CommunityApplicationEmailInput = MembershipApplicationValues & {
  source: "page" | "dialog";
  submittedAt: Date;
  sourcePath: string;
  countryLabel: string;
};

export type CommunityEmailBundle = {
  subject: string;
  html: string;
  text: string;
};

function sourceLabel(source: CommunityApplicationEmailInput["source"]) {
  return source === "page" ? "Page" : "Dialog";
}

// This is the email that is sent to the internal team when a new community application is received.
export function CommunityApplicationNotificationTemplate({
  input,
}: {
  input: CommunityApplicationEmailInput;
}) {
  const fields = [
    { label: "Name", value: input.fullName },
    ...(input.email
      ? [{ label: "Email", value: input.email, href: `mailto:${input.email}` }]
      : []),
    { label: "Phone", value: input.phone },
    { label: "Country", value: input.countryLabel },
    ...(input.country === "NG" && input.state
      ? [{ label: "State", value: input.state }]
      : []),
    {
      label: "Category",
      value: input.category === "other" ? "Other" : input.category,
    },
    ...(input.category === "other" && input.categoryDescription
      ? [{ label: "Category description", value: input.categoryDescription }]
      : []),
    { label: "Form source", value: sourceLabel(input.source) },
    { label: "Received", value: formatSubmittedAt(input.submittedAt) },
    { label: "Source page", value: input.sourcePath },
  ];

  return (
    <EmailShell
      preview={`New membership application from ${input.fullName}`}
      eyebrow="Membership application"
      audience="internal"
      disclaimer="Internal notification · Do not forward externally"
    >
      <EmailBody variant="internal">
        <Text
          className={emailInternalClasses.display}
          style={emailInternalType.display}
        >
          Membership application
        </Text>
        <Text
          className={emailInternalClasses.lead}
          style={emailInternalType.lead}
        >
          {input.fullName} submitted a membership application through the{" "}
          {sourceLabel(input.source).toLowerCase()}.
        </Text>
        <EmailDetailSection title="Registration" fields={fields} />
      </EmailBody>
    </EmailShell>
  );
}

// This is the email that is sent to the subscriber when their community application is received.
export function CommunityApplicationReceiptTemplate({
  fullName,
}: {
  fullName: string;
}) {
  return (
    <EmailShell
      preview="Your community application was received."
      eyebrow="Application received"
      audience="subscriber"
    >
      <EmailBody variant="subscriber">
        <Text
          className={emailSubscriberClasses.display}
          style={emailSubscriberType.display}
        >
          Thanks, {fullName}.
        </Text>
        <Text
          className={emailSubscriberClasses.lead}
          style={emailSubscriberType.lead}
        >
          We received your community membership application. Our team will
          review it and be in touch.
        </Text>
        <EmailActionButton
          href={`${getEmailSiteUrl()}/community`}
          label="Explore the community"
          variant="subscriber"
        />
        <EmailSignOff variant="subscriber" />
      </EmailBody>
    </EmailShell>
  );
}
// This is the email that is sent to the internal team when a new community application is received.
export async function buildCommunityApplicationNotificationEmail(
  input: CommunityApplicationEmailInput,
): Promise<CommunityEmailBundle> {
  const { html, text } = await renderEmailTemplate(
    <CommunityApplicationNotificationTemplate input={input} />,
  );
  return { subject: `Community application: ${input.fullName}`, html, text };
}

// This is the email that is sent to the subscriber when their community application is received.
export async function buildCommunityApplicationReceiptEmail(
  input: CommunityApplicationEmailInput,
): Promise<CommunityEmailBundle> {
  const { html, text } = await renderEmailTemplate(
    <CommunityApplicationReceiptTemplate fullName={input.fullName} />,
  );
  return {
    subject: "Community application received — iProduce Africa",
    html,
    text,
  };
}
