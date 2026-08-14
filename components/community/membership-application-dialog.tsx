"use client";

import { MembershipApplicationForm } from "@/components/community/application-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { communityPageContent } from "@/content/community";

export function MembershipApplicationDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const content = communityPageContent.application;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100vh-1rem)] max-w-[calc(100vw-0.75rem)] gap-0 overflow-y-auto rounded-xl p-0 sm:max-h-[calc(100vh-2rem)] sm:max-w-2xl">
        <DialogTitle className="sr-only">{content.dialog.title}</DialogTitle>
        <DialogDescription className="sr-only">
          Apply in one short form. Your phone number is the primary contact
          channel.
        </DialogDescription>
        <MembershipApplicationForm
          content={{ ...content.form, title: content.dialog.title }}
          source="dialog"
          submitLabel={content.dialog.submitLabel}
          onClose={() => onOpenChange(false)}
          surface="plain"
        />
      </DialogContent>
    </Dialog>
  );
}
