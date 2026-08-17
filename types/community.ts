import type {
  ApplyBannerContent,
  BenefitsSectionContent,
  CommunityHeroContent,
  CtaSectionContent,
  FaqSectionContent,
} from "@/types/content";

export type ThreeStepItem = {
  label: string;
  title: string;
  description: string;
};

export type ThreeStepsContent = {
  title: string;
  steps: readonly ThreeStepItem[];
};

export type WhoShouldJoinIconKey =
  | "sprout"
  | "tree-pine"
  | "factory"
  | "truck"
  | "store"
  | "coins"
  | "user-round"
  | "lightbulb"
  | "globe";

export type WhoShouldJoinItem = {
  icon: WhoShouldJoinIconKey;
  title: string;
  description: string;
};

export type WhoShouldJoinContent = {
  eyebrow: string;
  title: string;
  description: string;
  items: readonly WhoShouldJoinItem[];
};

export type CommunityPreviewMessage = {
  id: string;
  senderName: string;
  senderRole: string;
  senderTone: "leaf" | "tangerine";
  initials: string;
  text: string;
  align: "left" | "right";
  bubbleTone: "grey" | "green";
};

export type CommunityPreviewChannel = {
  id: string;
  label: string;
  status: "live" | "coming-soon";
  href?: string;
};

export type CommunityPreviewFeature = {
  icon: "message-square" | "megaphone" | "lightbulb";
  title: string;
  description: string;
};

export type CommunityPreviewContent = {
  eyebrow: string;
  title: string;
  description: string;
  chat: {
    title: string;
    membersOnlineLabel: string;
    pinnedBanner: string;
    messages: readonly CommunityPreviewMessage[];
  };
  features: readonly CommunityPreviewFeature[];
  channels: readonly CommunityPreviewChannel[];
};

export type MemberStoryItem = {
  /** Stable React key — Sanity's `_id` once CMS-fed. Names aren't
   * guaranteed unique, so `name` alone isn't safe as a key. */
  id: string;
  result: string;
  challenge: string;
  withIProduce: string;
  name: string;
  age?: number;
  initials: string;
  role: string;
  country: string;
};

export type MemberStoriesContent = {
  eyebrow: string;
  title: string;
  items: readonly MemberStoryItem[];
};

export type MembershipApplicationFormOption = {
  value: string;
  label: string;
};

export type MembershipApplicationFormContent = {
  title: string;
  note: string;
  submitLabel: string;
  consentText: string;
  successTitle: string;
  successDescription: string;
  successNoChannelsDescription: string;
  duplicateTitle: string;
  duplicateDescription: string;
  duplicateResetLabel: string;
  sendAnotherLabel: string;
  otherOptionValue: string;
  placeholders: {
    fullName: string;
    country: string;
    state: string;
    category: string;
    categoryDescription: string;
    email: string;
    phone: string;
  };
  options: {
    countries: readonly MembershipApplicationFormOption[];
    states: readonly MembershipApplicationFormOption[];
    categories: readonly MembershipApplicationFormOption[];
  };
};

export type MembershipApplicationDialogContent = {
  title: string;
  submitLabel: string;
};

export type MembershipApplicationContent = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  checklist: readonly string[];
  form: MembershipApplicationFormContent;
  dialog: MembershipApplicationDialogContent;
};

export type CommunityPageContent = {
  hero: CommunityHeroContent;
  whyJoin: BenefitsSectionContent;
  applyBannerPrimary: ApplyBannerContent;
  threeSteps: ThreeStepsContent;
  whoShouldJoin: WhoShouldJoinContent;
  memberBenefits: BenefitsSectionContent;
  applyBannerSecondary: ApplyBannerContent;
  preview: CommunityPreviewContent;
  memberStories: MemberStoriesContent;
  application: MembershipApplicationContent;
  faqs: FaqSectionContent;
  cta: CtaSectionContent;
};
