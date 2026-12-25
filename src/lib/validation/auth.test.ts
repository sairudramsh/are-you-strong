import { describe, expect, it } from "vitest";
import {
  getSafeRedirectPath,
  loginSchema,
  registerSchema,
} from "./auth";

describe("auth validation", () => {
  it("validates login credentials", () => {
    expect(
      loginSchema.safeParse({ email: "player@example.com", password: "secret" })
        .success,
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: "not-an-email", password: "secret" })
        .success,
    ).toBe(false);
    expect(
      loginSchema.safeParse({ email: "player@example.com", password: "" })
        .success,
    ).toBe(false);
  });

  it("enforces password confirmation, username rules, and 18+ confirmation", () => {
    expect(
      registerSchema.safeParse({
        username: "shadow_01",
        email: "player@example.com",
        password: "strongpassword123",
        confirmPassword: "strongpassword123",
        isAdult: true,
      }).success,
    ).toBe(true);

    expect(
      registerSchema.safeParse({
        username: "ab",
        email: "player@example.com",
        password: "strongpassword123",
        confirmPassword: "strongpassword123",
        isAdult: true,
      }).success,
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        username: "shadow_01",
        email: "player@example.com",
        password: "strongpassword123",
        confirmPassword: "mismatchpassword",
        isAdult: true,
      }).success,
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        username: "shadow_01",
        email: "player@example.com",
        password: "strongpassword123",
        confirmPassword: "strongpassword123",
        isAdult: false,
      }).success,
    ).toBe(false);
  });

  it("allows only safe internal relative redirect targets", () => {
    expect(getSafeRedirectPath("/characters")).toBe("/characters");
    expect(getSafeRedirectPath("/dashboard")).toBe("/dashboard");
    expect(getSafeRedirectPath("https://evil.example")).toBe("/dashboard");
    expect(getSafeRedirectPath("//evil.example")).toBe("/dashboard");
    expect(getSafeRedirectPath(null)).toBe("/dashboard");
  });
});
