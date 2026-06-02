import { describe, it, expect } from "vitest"
import { CookieSchema } from "../cookies"

describe("CookieSchema", () => {
  it("parses a valid cookie with all fields", () => {
    const result = CookieSchema.safeParse({
      name: "session",
      value: "abc123",
      domain: ".example.com",
      path: "/",
      expires: "2025-12-31T23:59:59.000Z",
      maxAge: 3600,
      httpOnly: true,
      secure: true,
      sameSite: "Strict",
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.name).toBe("session")
      expect(result.data.sameSite).toBe("Strict")
    }
  })

  it("parses a cookie without optional fields", () => {
    const result = CookieSchema.safeParse({
      name: "token",
      value: "xyz",
      domain: "example.com",
      path: "/api",
      httpOnly: false,
      secure: false,
      sameSite: "Lax",
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.expires).toBeUndefined()
      expect(result.data.maxAge).toBeUndefined()
    }
  })

  it("rejects cookie with missing required name", () => {
    const result = CookieSchema.safeParse({
      value: "abc",
      domain: ".example.com",
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "None",
    })
    expect(result.success).toBe(false)
  })

  it("rejects cookie with invalid sameSite value", () => {
    const result = CookieSchema.safeParse({
      name: "test",
      value: "val",
      domain: "example.com",
      path: "/",
      httpOnly: false,
      secure: false,
      sameSite: "Invalid",
    })
    expect(result.success).toBe(false)
  })

  it("rejects cookie with missing domain", () => {
    const result = CookieSchema.safeParse({
      name: "test",
      value: "val",
      path: "/",
      httpOnly: false,
      secure: false,
      sameSite: "Lax",
    })
    expect(result.success).toBe(false)
  })

  it("accepts all valid sameSite values", () => {
    for (const sameSite of ["None", "Lax", "Strict"]) {
      const result = CookieSchema.safeParse({
        name: "test",
        value: "val",
        domain: "example.com",
        path: "/",
        httpOnly: false,
        secure: false,
        sameSite,
      })
      expect(result.success).toBe(true)
    }
  })
})
