import { z } from "zod";

import { OTHER_OPTION_VALUE } from "@/schemas/constants";
import {
  emailSchema,
  internationalPhoneSchema,
  requiredTrimmedText,
  requireOtherDetail,
} from "@/schemas/fields";
import {
  withPublicFormClientEnvelope,
  withPublicFormEnvelope,
} from "@/schemas/public-form";

const membershipApplicationShape = {
  fullName: requiredTrimmedText(2, "Please share your full name"),
  phone: internationalPhoneSchema,
  email: z.union([z.literal(""), emailSchema]),
  country: z.string().min(1, "Pick your country"),
  state: z.string().optional(),
  category: z.string().min(1, "Pick a category"),
  categoryDescription: z.string().optional(),
};

function refineMembershipLocationAndCategory(
  data: {
    country: string;
    state?: string;
    category: string;
    categoryDescription?: string;
  },
  ctx: z.RefinementCtx,
) {
  if (data.country === "NG" && !data.state?.trim()) {
    ctx.addIssue({
      code: "custom",
      path: ["state"],
      message: "Please select your state",
    });
  }

  requireOtherDetail(ctx, {
    selectedValue: data.category,
    otherValue: OTHER_OPTION_VALUE,
    detailValue: data.categoryDescription,
    path: "categoryDescription",
    message: "Please describe what you do",
  });
}

export const membershipApplicationSchema = z
  .object(membershipApplicationShape)
  .superRefine(refineMembershipLocationAndCategory);

export const membershipApplicationDialogSchema = membershipApplicationSchema;

export type MembershipApplicationValues = z.infer<
  typeof membershipApplicationSchema
>;

export type MembershipApplicationDialogValues = z.infer<
  typeof membershipApplicationDialogSchema
>;

export const membershipApplicationDefaultValues: MembershipApplicationValues = {
  fullName: "",
  email: "",
  phone: "",
  country: "NG",
  state: "",
  category: "",
  categoryDescription: "",
};

export const membershipApplicationDialogDefaultValues =
  membershipApplicationDefaultValues;

export const membershipApplicationDialogStepKeys = ["application"] as const;

export type MembershipApplicationDialogStepKey =
  (typeof membershipApplicationDialogStepKeys)[number];

export const membershipApplicationDialogStepSchemas: Record<
  MembershipApplicationDialogStepKey,
  z.ZodTypeAny
> = {
  application: membershipApplicationDialogSchema,
};

export const membershipApplicationDialogStepFields: Record<
  MembershipApplicationDialogStepKey,
  (keyof MembershipApplicationDialogValues)[]
> = {
  application: [
    "fullName",
    "phone",
    "email",
    "country",
    "state",
    "category",
    "categoryDescription",
  ],
};

export const communityPageApplicationSubmitSchema = withPublicFormEnvelope(
  membershipApplicationSchema.and(z.object({ source: z.literal("page") })),
);

export const communityDialogApplicationSubmitSchema = withPublicFormEnvelope(
  membershipApplicationDialogSchema.and(
    z.object({ source: z.literal("dialog") }),
  ),
);

export const communityPageApplicationClientSchema =
  withPublicFormClientEnvelope(
    membershipApplicationSchema.and(z.object({ source: z.literal("page") })),
  );

export const communityDialogApplicationClientSchema =
  withPublicFormClientEnvelope(
    membershipApplicationDialogSchema.and(
      z.object({ source: z.literal("dialog") }),
    ),
  );

export const communityApplicationSubmitSchema = z.union([
  communityPageApplicationSubmitSchema,
  communityDialogApplicationSubmitSchema,
]);

export type CommunityPageApplicationClientValues = z.infer<
  typeof communityPageApplicationClientSchema
>;

export type CommunityDialogApplicationClientValues = z.infer<
  typeof communityDialogApplicationClientSchema
>;
