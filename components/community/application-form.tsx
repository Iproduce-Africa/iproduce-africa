"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { MembershipApplicationSuccess } from "@/components/community/membership-application-success";
import {
  ComboboxFormField,
  PhoneFormField,
  SelectFormField,
  TextFormField,
} from "@/components/shared/form-fields";
import { FormSubmitButton } from "@/components/shared/form-submit-button";
import { Form } from "@/components/ui/form";
import {
  countryComboboxCopy,
  countryComboboxGroups,
} from "@/content/countries";
import { usePublicFormSubmit } from "@/hooks/use-public-form-submit";
import { asFormResolver } from "@/lib/forms/as-form-resolver";
import { withPublicFormSecurity } from "@/lib/forms/public-form-defaults";
import { cn } from "@/lib/utils";
import {
  communityDialogApplicationClientSchema,
  communityPageApplicationClientSchema,
  membershipApplicationDefaultValues,
  type MembershipApplicationValues,
} from "@/schemas/community";
import type { PublicFormEnvelope } from "@/schemas/public-form";
import type { MembershipApplicationFormContent } from "@/types/community";

type Source = "page" | "dialog";
type MembershipClientValues = MembershipApplicationValues &
  PublicFormEnvelope & { source: Source };

type MembershipApplicationFormProps = {
  content: MembershipApplicationFormContent;
  source?: Source;
  submitLabel?: string;
  onClose?: () => void;
  communityChannels?: { whatsapp?: string; telegram?: string };
  surface?: "card" | "plain";
};

export function MembershipApplicationForm({
  content,
  source = "page",
  submitLabel = content.submitLabel,
  onClose,
  communityChannels,
  surface = "card",
}: MembershipApplicationFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [duplicate, setDuplicate] = useState(false);
  const [channels, setChannels] = useState(communityChannels);
  const otherValue = content.otherOptionValue;
  const form = useForm<MembershipClientValues>({
    resolver: asFormResolver<MembershipClientValues>(
      source === "page"
        ? communityPageApplicationClientSchema
        : communityDialogApplicationClientSchema,
    ),
    defaultValues: withPublicFormSecurity({
      ...membershipApplicationDefaultValues,
      source,
    }),
    mode: "onBlur",
  });
  const country = useWatch({ control: form.control, name: "country" });
  const category = useWatch({ control: form.control, name: "category" });
  const { isSubmitting, submitError, submit } = usePublicFormSubmit(
    "/api/community/application",
    {
      successToast: content.successTitle,
      duplicateSuccessToast: content.duplicateTitle,
      skipTurnstile: true,
    },
  );

  useEffect(() => {
    if (country !== "NG") form.setValue("state", "");
  }, [country, form]);

  useEffect(() => {
    if (category !== otherValue) form.setValue("categoryDescription", "");
  }, [category, form, otherValue]);

  async function onSubmit(values: MembershipClientValues) {
    const result = await submit({ ...values, source });
    if (result.success) {
      setDuplicate(Boolean(result.duplicate));
      setChannels(result.communityChannels);
      setSubmitted(true);
    }
  }

  function reset() {
    form.reset(
      withPublicFormSecurity({ ...membershipApplicationDefaultValues, source }),
    );
    setSubmitted(false);
    setDuplicate(false);
    setChannels(communityChannels);
  }

  if (submitted) {
    const hasChannel = Boolean(channels?.whatsapp || channels?.telegram);

    if (surface === "plain") {
      return (
        <MembershipApplicationSuccess
          title={content.title}
          successTitle={content.successTitle}
          duplicate={duplicate}
          duplicateTitle={content.duplicateTitle}
          duplicateDescription={content.duplicateDescription}
          duplicateResetLabel={content.duplicateResetLabel}
          description={
            hasChannel
              ? content.successDescription
              : content.successNoChannelsDescription
          }
          sendAnotherLabel={content.sendAnotherLabel}
          channels={channels}
          onReset={reset}
          onClose={onClose}
        />
      );
    }

    return (
      <MembershipApplicationSuccess
        title={content.title}
        successTitle={content.successTitle}
        duplicate={duplicate}
        duplicateTitle={content.duplicateTitle}
        duplicateDescription={content.duplicateDescription}
        duplicateResetLabel={content.duplicateResetLabel}
        description={
          hasChannel
            ? content.successDescription
            : content.successNoChannelsDescription
        }
        sendAnotherLabel={content.sendAnotherLabel}
        channels={channels}
        onReset={reset}
        onClose={onClose}
        framed
      />
    );
  }

  return (
    <div
      className={cn(
        "bg-white",
        surface === "card"
          ? "border-default elevation-2 rounded-xl p-6 sm:p-8 lg:p-10"
          : "p-6 sm:p-8",
      )}
    >
      <div className="flex flex-col gap-1.5">
        <h3 className="text-foreground font-serif text-xl font-semibold sm:text-2xl">
          {content.title}
        </h3>
        <p className="text-fg-muted text-sm">{content.note}</p>
      </div>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-5 flex flex-col gap-4"
          noValidate
        >
          <TextFormField
            control={form.control}
            name="fullName"
            placeholder={content.placeholders.fullName}
            autoComplete="name"
          />
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            <PhoneFormField
              control={form.control}
              name="phone"
              placeholder={content.placeholders.phone}
            />
            <TextFormField
              control={form.control}
              name="email"
              type="email"
              placeholder={content.placeholders.email}
              autoComplete="email"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            <ComboboxFormField
              control={form.control}
              name="country"
              placeholder={content.placeholders.country}
              groups={countryComboboxGroups}
              searchPlaceholder={countryComboboxCopy.searchPlaceholder}
              emptyMessage={countryComboboxCopy.emptyMessage}
              emptyHint={countryComboboxCopy.emptyHint}
            />
            {country === "NG" ? (
              <SelectFormField
                control={form.control}
                name="state"
                placeholder={content.placeholders.state}
                options={content.options.states}
              />
            ) : (
              <div aria-hidden />
            )}
          </div>
          <SelectFormField
            control={form.control}
            name="category"
            placeholder={content.placeholders.category}
            options={content.options.categories}
          />
          {category === otherValue ? (
            <TextFormField
              control={form.control}
              name="categoryDescription"
              placeholder={content.placeholders.categoryDescription}
            />
          ) : null}
          <input
            {...form.register("hpField")}
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            className="pointer-events-none absolute left-[-9999px] h-0 w-0 opacity-0"
          />
          {submitError ? (
            <p className="text-destructive text-sm" role="alert">
              {submitError}
            </p>
          ) : null}
          <FormSubmitButton
            isSubmitting={isSubmitting}
            label={submitLabel}
            showArrow
            variant="green"
            size="md"
            fullWidth
            className="mt-2"
          />
          <p className="text-fg-subtle text-center text-xs leading-5">
            {content.consentText}
          </p>
        </form>
      </Form>
    </div>
  );
}
