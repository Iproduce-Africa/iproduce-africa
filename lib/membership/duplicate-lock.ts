import "server-only";

import { createHash, randomUUID } from "node:crypto";

import { Redis } from "@upstash/redis";

import {
  normalizeMembershipIdentity,
  normalizeMembershipPhone,
} from "@/lib/airtable/membership";

// The guarded work is only the duplicate lookup and canonical Airtable write.
// The TTL has to outlast both calls, or the lock can expire mid-flight and a
// second request can write a second row. Resend and Sanity work happen after
// the lock is released.
const LOCK_TTL_SECONDS = 30;
const LOCK_RETRY_COUNT = 8;
const LOCK_RETRY_DELAY_MS = 200;

// Releasing by key alone lets a slow request delete a lock a later request
// now owns, so only delete when the stored token is still ours.
const RELEASE_IF_OWNED_SCRIPT = `
if redis.call("get", KEYS[1]) == ARGV[1] then
  return redis.call("del", KEYS[1])
end
return 0
`;

/**
 * Thrown when an identical application is still in flight after the retry
 * budget. The public-form handler maps it to the existing generic retryable
 * delivery error; a busy lock does not prove a record was created.
 */
export class MembershipDuplicateLockBusyError extends Error {
  constructor() {
    super("membership_duplicate_lock_busy");
    this.name = "MembershipDuplicateLockBusyError";
  }
}

function hasUpstashConfig() {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  );
}

function shouldSkipLockLocally() {
  return process.env.NODE_ENV === "development" && !hasUpstashConfig();
}

function getLockKey(fullName: string, phone: string) {
  const identity = `${normalizeMembershipPhone(phone)}:${normalizeMembershipIdentity(fullName)}`;
  const digest = createHash("sha256").update(identity).digest("hex");
  return `public-form:membership-duplicate:${digest}`;
}

function createRedis() {
  if (!hasUpstashConfig()) return null;

  return new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
}

function waitForRetry() {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, LOCK_RETRY_DELAY_MS);
  });
}

export async function withMembershipDuplicateLock<T>(
  identity: { fullName: string; phone: string },
  work: () => Promise<T>,
) {
  if (shouldSkipLockLocally()) return work();

  const redis = createRedis();
  if (!redis) return work();

  const key = getLockKey(identity.fullName, identity.phone);
  const token = randomUUID();

  for (let attempt = 0; attempt < LOCK_RETRY_COUNT; attempt += 1) {
    const acquired = await redis.set(key, token, {
      nx: true,
      ex: LOCK_TTL_SECONDS,
    });

    if (acquired) {
      try {
        return await work();
      } finally {
        await redis
          .eval(RELEASE_IF_OWNED_SCRIPT, [key], [token])
          .catch(() => undefined);
      }
    }

    if (attempt < LOCK_RETRY_COUNT - 1) await waitForRetry();
  }

  throw new MembershipDuplicateLockBusyError();
}
