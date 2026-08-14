import { describe, expect, it } from "vitest";

import {
  communityPageApplicationSubmitSchema,
  membershipApplicationDefaultValues,
} from "@/schemas/community";

const validEnvelope = {
  hpField: "",
  turnstileToken: "",
};

describe("membership application schema", () => {
  it("accepts Nigeria with a state and optional email omitted", () => {
    const result = communityPageApplicationSubmitSchema.safeParse({
      ...membershipApplicationDefaultValues,
      fullName: "Amina Yusuf",
      phone: "+2348012345678",
      state: "Kaduna",
      category: "Farmers",
      source: "page",
      ...validEnvelope,
    });

    expect(result.success).toBe(true);
  });

  it("requires a Nigerian state and an Other description", () => {
    const missingState = communityPageApplicationSubmitSchema.safeParse({
      ...membershipApplicationDefaultValues,
      fullName: "Amina Yusuf",
      phone: "+2348012345678",
      category: "Farmers",
      source: "page",
      ...validEnvelope,
    });
    const missingOtherDescription =
      communityPageApplicationSubmitSchema.safeParse({
        ...membershipApplicationDefaultValues,
        fullName: "Amina Yusuf",
        phone: "+2348012345678",
        state: "Kaduna",
        category: "other",
        source: "page",
        ...validEnvelope,
      });

    expect(missingState.success).toBe(false);
    expect(missingOtherDescription.success).toBe(false);
  });

  it("allows a non-Nigerian country without a Nigerian state", () => {
    const result = communityPageApplicationSubmitSchema.safeParse({
      ...membershipApplicationDefaultValues,
      fullName: "Amina Yusuf",
      phone: "+233201234567",
      country: "GH",
      state: "",
      category: "Farmers",
      source: "page",
      ...validEnvelope,
    });

    expect(result.success).toBe(true);
  });
});
