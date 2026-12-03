import { newsletterSignupSharedCopy } from "@/content/newsletter";
import type { SiteConfig } from "@/types/site";

export const siteConfig = {
  name: "iProduce Africa",
  description:
    "Unlocking local and global agribusiness opportunities for African agripreneurs.",
  siteUrl: "https://iproduceafrica.com",
  keywords: [
    "iProduce Africa",
    "agribusiness Africa",
    "African agripreneurs",
    "agriculture training Africa",
    "agritech Africa",
    "agribusiness community",
    "market access for farmers",
    "African agriculture ecosystem",
  ],
  email: "info@iproduceafrica.com",
  phone: "+234 803 410 8745",
  hours: "Monday - Friday, 08 am - 05 pm",
  address: "3, Baltic Crescent, Maitama, Abuja",
  learningPlatform: {
    label: "Explore courses",
    href: "https://courses.iproduceafrica.com/",
    accessibleLabel: "Explore courses on iProduce LMS (opens in a new tab)",
  },
  socialLinks: [
    { label: "Instagram", platform: "instagram", href: undefined },
    { label: "LinkedIn", platform: "linkedin", href: undefined },
    { label: "Facebook", platform: "facebook", href: undefined },
    { label: "YouTube", platform: "youtube", href: undefined },
  ],
  footer: {
    description:
      "Building Africa's connected agribusiness ecosystem through learning, networking, and strategic partnerships.",
    linkGroups: [
      {
        title: "Explore",
        links: [
          { label: "About us", href: "/about" },
          { label: "Academy", href: "/academy" },
          { label: "Community", href: "/community" },
          { label: "Partnerships", href: "/partners" },
        ],
      },
      {
        title: "Academy",
        links: [
          { label: "Webinars & Events", href: "/academy/webinars" },
          { label: "Courses", href: "/academy/courses" },
          { label: "Blog/Insights", href: "/academy/blog" },
        ],
      },
    ],
    newsletter: {
      ...newsletterSignupSharedCopy,
      title: "Stay in the loop",
      description: "Get updates on new trainings and ecosystem news.",
      placeholder: "Your email address",
      submitLabel: "Subscribe to newsletter",
      submittingLabel: "Subscribing...",
    },
    legalLinks: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Cookies", href: "/cookies" },
      { label: "Accessibility", href: "/accessibility" },
    ],
  },
} satisfies SiteConfig;
