import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  set: vi.fn(),
  eval: vi.fn(),
}));

vi.mock("@upstash/redis", () => ({
  Redis: class {
    set = mocks.set;
    eval = mocks.eval;
  },
}));

import {
  MembershipDuplicateLockBusyError,
  withMembershipDuplicateLock,
} from "@/lib/membership/duplicate-lock";

describe("withMembershipDuplicateLock", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.example.com");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "redis-test");
    mocks.set.mockResolvedValue("OK");
    mocks.eval.mockResolvedValue(1);
  });

  it("runs the protected work once and releases the hashed identity lock", async () => {
    const work = vi.fn().mockResolvedValue("created");

    await expect(
      withMembershipDuplicateLock(
        { fullName: "Amina Yusuf", phone: "+2348012345678" },
        work,
      ),
    ).resolves.toBe("created");

    expect(work).toHaveBeenCalledOnce();
    expect(mocks.set).toHaveBeenCalledOnce();
    expect(mocks.set.mock.calls[0]?.[0]).not.toContain("Amina");
    expect(mocks.set.mock.calls[0]?.[0]).not.toContain("2348012345678");
    expect(mocks.set.mock.calls[0]?.[2]).toMatchObject({ nx: true, ex: 30 });
    expect(mocks.eval).toHaveBeenCalledOnce();
  });

  it("releases the lock only while this request still owns it", async () => {
    await withMembershipDuplicateLock(
      { fullName: "Amina Yusuf", phone: "+2348012345678" },
      vi.fn().mockResolvedValue("created"),
    );

    const [script, keys, args] = mocks.eval.mock.calls[0] as [
      string,
      string[],
      string[],
    ];
    expect(script).toContain('redis.call("get", KEYS[1]) == ARGV[1]');
    expect(keys[0]).toBe(mocks.set.mock.calls[0]?.[0]);
    expect(args[0]).toBe(mocks.set.mock.calls[0]?.[1]);
  });

  it("reports a busy lock once the retry budget is spent", async () => {
    mocks.set.mockResolvedValue(null);
    const work = vi.fn();

    await expect(
      withMembershipDuplicateLock(
        { fullName: "Amina Yusuf", phone: "+2348012345678" },
        work,
      ),
    ).rejects.toBeInstanceOf(MembershipDuplicateLockBusyError);

    expect(work).not.toHaveBeenCalled();
    expect(mocks.eval).not.toHaveBeenCalled();
  });

  it("waits briefly for an in-flight request before acquiring the lock", async () => {
    mocks.set.mockResolvedValueOnce(null).mockResolvedValueOnce("OK");
    const work = vi.fn().mockResolvedValue("created");

    await expect(
      withMembershipDuplicateLock(
        { fullName: "Amina Yusuf", phone: "+2348012345678" },
        work,
      ),
    ).resolves.toBe("created");

    expect(mocks.set).toHaveBeenCalledTimes(2);
    expect(work).toHaveBeenCalledOnce();
  });
});
