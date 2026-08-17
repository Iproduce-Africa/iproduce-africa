import { countryOptions } from "@/content/countries";
import { placeholderImages } from "@/lib/placeholder-images";
import { OTHER_OPTION_VALUE } from "@/schemas/constants";
import type { CommunityPageContent } from "@/types/community";

const nigerianStates = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Federal Capital Territory",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
].map((label) => ({ value: label, label }));

// Temporary source pending the final client category list. These labels match
// the approved Community “Who should join?” audience language.
const membershipCategories = [
  "Farmers",
  "Input Suppliers",
  "Processors",
  "Logistics Providers",
  "Traders & Retailers",
  "Investors",
  "Women in Agriculture",
  "Youth Agripreneurs",
  "Agribusiness Organisations",
  OTHER_OPTION_VALUE,
].map((label) => ({
  value: label === OTHER_OPTION_VALUE ? OTHER_OPTION_VALUE : label,
  label: label === OTHER_OPTION_VALUE ? "Other" : label,
}));

export const communityPageContent = {
  hero: {
    eyebrow: "Membership",
    eyebrowTone: "tangerine",
    title: {
      lead: "Join our ",
      accent: "Agribusiness community.",
    },
    description:
      "Become part of a network of farmers, agripreneurs, investors, and ecosystem leaders shaping agriculture across Africa — including a growing community of women in agriculture.",
    primaryCta: {
      label: "Join our Community",
      href: "/community#membership-application",
      action: "membership-dialog",
    },
    secondaryCta: {
      label: "Explore Member Benefits",
      href: "/community#member-benefits",
    },
    membersLabel: "Agripreneurs, operators and ecosystem builders",
    members: [
      {
        name: "Community member",
        initials: "AM",
        image: placeholderImages.communityMembers.one,
      },
      {
        name: "Community member",
        initials: "BK",
        image: placeholderImages.communityMembers.two,
      },
      {
        name: "Community member",
        initials: "CD",
        image: placeholderImages.communityMembers.three,
      },
    ],
    orbit: {
      rings: [
        {
          radius: 160,
          duration: 34,
          reverse: true,
          items: [
            {
              label: "Exporters",
              icon: "package",
              tone: "tangerine",
              angle: 258,
            },
            {
              label: "Investors",
              icon: "trending-up",
              tone: "tangerine",
              angle: 12,
            },
          ],
        },
        {
          radius: 230,
          duration: 46,
          items: [
            { label: "Farmers", icon: "sprout", tone: "leaf", angle: 270 },
            {
              label: "Logistics",
              icon: "truck",
              tone: "tangerine",
              angle: 322,
            },
            {
              label: "Women in Agriculture",
              icon: "user-round",
              tone: "leaf",
              angle: 108,
            },
            { label: "Processors", icon: "factory", tone: "leaf", angle: 168 },
            {
              label: "Youth Agripreneurs",
              icon: "lightbulb",
              tone: "leaf",
              angle: 222,
            },
          ],
        },
      ],
    },
  },
  whyJoin: {
    eyebrow: "Why join",
    title: "The Academy teaches. Membership connects.",
    description:
      "Belonging, access, networking and opportunity — everything that happens beyond the classroom.",
    items: [
      {
        icon: "sprout",
        tone: "leaf",
        title: "Idea for startups",
        description:
          "Exclusive access to webinars, events and Academy programmes before anyone else.",
      },
      {
        icon: "handshake",
        tone: "tangerine",
        title: "Build valuable connections",
        description:
          "Connect with agribusiness stakeholders across the continent — by sector and country.",
      },
      {
        icon: "lightbulb",
        tone: "leaf",
        title: "Discover new opportunities",
        description:
          "Explore collaborations, market opportunities and industry initiatives as they open.",
      },
      {
        icon: "mail",
        tone: "tangerine",
        title: "Stay informed",
        description:
          "Receive industry updates, event invitations and insights straight to your inbox.",
      },
      {
        icon: "globe",
        tone: "leaf",
        title: "Expand your network",
        description:
          "Join a growing Pan-African agribusiness ecosystem built for AfCFTA-era trade.",
      },
      {
        icon: "trending-up",
        tone: "tangerine",
        title: "Increase your visibility",
        description:
          "Showcase your expertise and your organisation within the community.",
      },
    ],
  },
  applyBannerPrimary: {
    title: "It only takes two minutes",
    subtitle:
      "Start your application and join Africa's agribusiness community.",
    ctas: [
      {
        label: "Join our Community",
        href: "/community#membership-application",
        variant: "green",
        action: "membership-dialog",
      },
      {
        label: "Explore Member Benefits",
        href: "/community#member-benefits",
        variant: "green-outline",
      },
    ],
  },
  threeSteps: {
    title: "Three steps from application to alliance",
    steps: [
      {
        label: "Step 1",
        title: "Join",
        description:
          "Complete your membership application — it takes about two minutes.",
      },
      {
        label: "Step 2",
        title: "Connect",
        description:
          "Gain access to community opportunities and networking activities across Africa.",
      },
      {
        label: "Step 3",
        title: "Collaborate",
        description:
          "Build partnerships, alliances and business relationships that cross borders.",
      },
    ],
  },
  whoShouldJoin: {
    eyebrow: "Designed for",
    title: "Who should join?",
    description:
      "The community is built for every link in the agricultural value chain.",
    items: [
      {
        icon: "sprout",
        title: "Farmers",
        description: "Smallholder to commercial",
      },
      {
        icon: "tree-pine",
        title: "Input Suppliers",
        description: "Seeds, equipment & agro-inputs",
      },
      {
        icon: "factory",
        title: "Processors",
        description: "Value addition & manufacturing",
      },
      {
        icon: "truck",
        title: "Logistics Providers",
        description: "Storage, haulage & cold chain",
      },
      {
        icon: "store",
        title: "Traders & Retailers",
        description: "Local & cross-border trade",
      },
      {
        icon: "coins",
        title: "Investors",
        description: "Funds, banks & angels",
      },
      {
        icon: "user-round",
        title: "Women in Agriculture",
        description: "Founders, operators & leaders",
      },
      {
        icon: "lightbulb",
        title: "Youth Agripreneurs",
        description: "The next generation",
      },
      {
        icon: "globe",
        title: "Agribusiness Organisations",
        description: "Co-ops, NGOs & associations",
      },
    ],
  },
  memberBenefits: {
    eyebrow: "Member benefits",
    title: "What membership unlocks",
    items: [
      {
        icon: "graduation-cap",
        tone: "leaf",
        title: "Academy access",
        description:
          "Courses, webinars, events and resources — your learning home base.",
      },
      {
        icon: "users",
        tone: "tangerine",
        title: "Community access",
        description: "Join networking initiatives and member-only discussions.",
      },
      {
        icon: "handshake",
        tone: "leaf",
        title: "Business connections",
        description:
          "Meet potential collaborators in your sector across Africa.",
      },
      {
        icon: "trending-up",
        tone: "tangerine",
        title: "Industry opportunities",
        description:
          "Discover trade and ecosystem opportunities as they emerge.",
      },
      {
        icon: "clock",
        tone: "leaf",
        title: "Event invitations",
        description: "Priority access to programmes and networking events.",
      },
      {
        icon: "send",
        tone: "tangerine",
        title: "Updates & insights",
        description:
          "Regular industry communications, curated for your sector.",
      },
    ],
  },
  applyBannerSecondary: {
    title: "Ready to unlock every benefit?",
    subtitle: "Become a member and tap into the full iProduce network.",
    ctas: [
      {
        label: "Join our Community",
        href: "/community#membership-application",
        variant: "green",
        action: "membership-dialog",
      },
    ],
  },
  preview: {
    eyebrow: "Community preview",
    title: "Connect with Africa's agribusiness ecosystem",
    description:
      "Inside the community, members share opportunities, announce events and find the people they need — then take deals forward together.",
    chat: {
      title: "iProduce Africa · Community",
      membersOnlineLabel: "Member discussions",
      pinnedBanner: "Opportunity board · This week",
      messages: [
        {
          id: "ngozi",
          senderName: "Ngozi",
          senderRole: "Processor, Nigeria",
          senderTone: "leaf",
          initials: "NO",
          text: "Looking for shea suppliers who can support steady monthly volume — any members in Ghana or Burkina Faso?",
          align: "left",
          bubbleTone: "grey",
        },
        {
          id: "kwame",
          senderName: "Kwame",
          senderRole: "Farmer co-op, Ghana",
          senderTone: "tangerine",
          initials: "KA",
          text: "We can cover that volume. Sending you a connection request.",
          align: "right",
          bubbleTone: "green",
        },
        {
          id: "events",
          senderName: "iProduce Africa",
          senderRole: "Events",
          senderTone: "leaf",
          initials: "IP",
          text: "Webinar Thursday: Exporting under AfCFTA — members get priority seats. RSVP is open.",
          align: "left",
          bubbleTone: "grey",
        },
      ],
    },
    features: [
      {
        icon: "message-square",
        title: "Community discussions",
        description: "Sector channels where members exchange knowledge daily.",
      },
      {
        icon: "megaphone",
        title: "Event announcements",
        description: "Be first to hear about webinars, trainings and meetups.",
      },
      {
        icon: "lightbulb",
        title: "Opportunity sharing",
        description:
          "Supply requests, partnerships and market openings, posted by members.",
      },
    ],
    channels: [
      {
        id: "telegram",
        label: "Telegram",
        status: "coming-soon",
      },
      {
        id: "whatsapp",
        label: "WhatsApp",
        status: "coming-soon",
      },
    ],
  },
  memberStories: {
    eyebrow: "Member stories",
    title: "What members build here",
    items: [],
  },
  application: {
    id: "membership-application",
    eyebrow: "Become a member",
    title: "Ready to join the ecosystem?",
    description:
      "Tell us a little about yourself and what you do. Applications are reviewed by our team, and you'll hear back within five working days.",
    checklist: [
      "Co-develop programmes & initiatives",
      "Free to apply — no card required",
      "Open to individuals and organisations",
      "Reviewed within 5 working days",
      "Community invite sent on approval",
    ],
    form: {
      title: "Membership application",
      note: "Tell us a little about yourself and join Africa’s growing agribusiness community.",
      submitLabel: "Submit application",
      consentText:
        "We’ll use these details only to follow up on your membership application.",
      successTitle: "Application sent",
      successDescription:
        "Thanks for applying to join the iProduce community. Our team will review your application and follow up within five working days.",
      successNoChannelsDescription:
        "Thanks for applying to join the iProduce community. Our team will follow up using the phone number you provided.",
      duplicateTitle: "Application already received",
      duplicateDescription:
        "We already have an application associated with this phone number. Our team will follow up using the phone number you provided.",
      duplicateResetLabel: "Review your details",
      sendAnotherLabel: "Submit another application",
      otherOptionValue: OTHER_OPTION_VALUE,
      placeholders: {
        fullName: "Full name",
        country: "Country",
        state: "State",
        category: "Category",
        categoryDescription: "Tell us what you do",
        email: "Email (optional)",
        phone: "Phone",
      },
      options: {
        countries: countryOptions,
        states: nigerianStates,
        categories: membershipCategories,
      },
    },
    dialog: {
      title: "Membership application",
      submitLabel: "Submit application",
    },
  },
  faqs: {
    eyebrow: "Frequently asked questions",
    title: "Questions, answered.",
    description:
      "Everything about joining, approval and the community — answered plainly.",
    categories: ["All", "Platform", "Membership", "Partners"] as const,
    items: [],
  },
  cta: {
    eyebrow: "Be part of the future",
    title: "Join the Future of African Agribusiness",
    descriptionLead:
      "Connect, learn and grow with a community committed to transforming agriculture across Africa.",
    description:
      "Join free, connect across borders, and turn conversations into alliances.",
    ctas: [
      {
        label: "Join our community",
        href: "/community#membership-application",
        variant: "green",
        icon: "users",
        action: "membership-dialog",
      },
      {
        label: "Partner with us",
        href: "/partners",
        variant: "tangerine",
        icon: "handshake",
      },
    ],
  },
} as const satisfies CommunityPageContent;
