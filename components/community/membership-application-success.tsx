"use client";

import { Check } from "lucide-react";
import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { useReducedMotionSafe } from "@/hooks/use-reduced-motion-safe";

type CommunityChannels = {
  whatsapp?: string;
  telegram?: string;
};

type MembershipApplicationSuccessProps = {
  title: string;
  successTitle: string;
  description: string;
  duplicate: boolean;
  duplicateTitle: string;
  duplicateDescription: string;
  duplicateResetLabel: string;
  sendAnotherLabel: string;
  channels?: CommunityChannels;
  onReset: () => void;
  onClose?: () => void;
  framed?: boolean;
};

export function MembershipApplicationSuccess({
  title,
  successTitle,
  description,
  duplicate,
  duplicateTitle,
  duplicateDescription,
  duplicateResetLabel,
  sendAnotherLabel,
  channels,
  onReset,
  onClose,
  framed = false,
}: MembershipApplicationSuccessProps) {
  const reduce = useReducedMotionSafe();
  const channelLinks = [
    channels?.whatsapp
      ? { href: channels.whatsapp, label: "Join WhatsApp" }
      : null,
    channels?.telegram
      ? { href: channels.telegram, label: "Join Telegram" }
      : null,
  ].filter((link): link is { href: string; label: string } => link !== null);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={reduce ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: reduce ? 0 : 0.28,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={framed ? "border-default elevation-2 rounded-xl bg-white" : ""}
    >
      <div className="border-grey-200 border-b px-5 pt-5 pb-4 sm:px-7 sm:pt-6 sm:pb-5">
        <h2 className="text-foreground pr-10 font-serif text-lg font-semibold sm:text-xl">
          {title}
        </h2>
      </div>

      <div className="flex flex-col items-center px-5 py-8 text-center sm:px-7 sm:py-10">
        <span
          aria-hidden
          className="border-leaf-300 bg-leaf-100 text-leaf-700 flex size-20 items-center justify-center rounded-full border-2 border-dashed"
        >
          <Check className="size-8" strokeWidth={2.5} />
        </span>
        <h3 className="text-foreground mt-6 font-serif text-xl font-semibold sm:text-2xl">
          {duplicate ? duplicateTitle : successTitle}
        </h3>
        <p className="text-fg-muted mt-3 max-w-lg text-sm leading-6 sm:text-base">
          {duplicate ? duplicateDescription : description}
        </p>

        {channelLinks.length > 0 ? (
          <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            {channelLinks.map((link, index) => (
              <Button
                key={link.label}
                asChild
                variant={index === 0 ? "green" : "green-outline"}
                size="sm"
                className="w-full px-6 sm:w-auto"
              >
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              </Button>
            ))}
          </div>
        ) : null}

        <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          {onClose ? (
            <Button
              type="button"
              variant="green"
              size="sm"
              onClick={onClose}
              className="w-full px-6 sm:w-auto sm:px-8"
            >
              Close
            </Button>
          ) : null}
          {!duplicate ? (
            <Button
              type="button"
              variant="green-outline"
              size="sm"
              onClick={onReset}
              className="w-full px-6 sm:w-auto sm:px-8"
            >
              {sendAnotherLabel}
            </Button>
          ) : !onClose ? (
            <Button
              type="button"
              variant="green-outline"
              size="sm"
              onClick={onReset}
              className="w-full px-6 sm:w-auto sm:px-8"
            >
              {duplicateResetLabel}
            </Button>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}
