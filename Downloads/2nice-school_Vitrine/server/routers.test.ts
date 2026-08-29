import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@2niceschool.com",
    name: "Admin",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as unknown as TrpcContext["res"],
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as unknown as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@example.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as unknown as TrpcContext["res"],
  };
}

describe("admin.stats", () => {
  it("allows admin to access stats", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    // Should not throw
    const result = await caller.admin.stats();
    expect(result).toBeDefined();
  });

  it("rejects non-admin users", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.stats()).rejects.toThrow();
  });

  it("rejects unauthenticated users", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.stats()).rejects.toThrow();
  });
});

describe("contact.submit", () => {
  it("validates input correctly", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    // Should reject invalid email
    await expect(
      caller.contact.submit({
        firstName: "Test",
        lastName: "User",
        email: "invalid-email",
        phone: "0555123456",
        serviceType: "general",
      })
    ).rejects.toThrow();
  });
});

describe("registration.submit", () => {
  it("validates input correctly", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    // Should reject empty firstName
    await expect(
      caller.registration.submit({
        type: "tutoring",
        firstName: "",
        lastName: "User",
        email: "test@example.com",
        phone: "0555123456",
      })
    ).rejects.toThrow();
  });
});
