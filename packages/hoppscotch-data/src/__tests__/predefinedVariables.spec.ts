import { describe, it, expect } from "vitest"
import { HOPP_SUPPORTED_PREDEFINED_VARIABLES } from "../predefinedVariables"

describe("HOPP_SUPPORTED_PREDEFINED_VARIABLES", () => {
  it("is a non-empty array", () => {
    expect(HOPP_SUPPORTED_PREDEFINED_VARIABLES.length).toBeGreaterThan(0)
  })

  it("every entry has a key starting with $", () => {
    for (const v of HOPP_SUPPORTED_PREDEFINED_VARIABLES) {
      expect(v.key.startsWith("$")).toBe(true)
    }
  })

  it("every entry has a non-empty description", () => {
    for (const v of HOPP_SUPPORTED_PREDEFINED_VARIABLES) {
      expect(v.description.length).toBeGreaterThan(0)
    }
  })

  it("every entry has a getValue function that returns a string", () => {
    for (const v of HOPP_SUPPORTED_PREDEFINED_VARIABLES) {
      const value = v.getValue()
      expect(typeof value).toBe("string")
    }
  })

  it("has no duplicate keys", () => {
    const keys = HOPP_SUPPORTED_PREDEFINED_VARIABLES.map((v) => v.key)
    expect(new Set(keys).size).toBe(keys.length)
  })

  describe("$guid", () => {
    const guidVar = HOPP_SUPPORTED_PREDEFINED_VARIABLES.find(
      (v) => v.key === "$guid"
    )!

    it("generates a v4-style GUID", () => {
      const guid = guidVar.getValue()
      expect(guid).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
      )
    })

    it("generates unique values", () => {
      const a = guidVar.getValue()
      const b = guidVar.getValue()
      expect(a).not.toBe(b)
    })
  })

  describe("$timestamp", () => {
    const tsVar = HOPP_SUPPORTED_PREDEFINED_VARIABLES.find(
      (v) => v.key === "$timestamp"
    )!

    it("returns a numeric string", () => {
      const ts = tsVar.getValue()
      expect(Number.isNaN(Number(ts))).toBe(false)
    })

    it("returns a reasonable UNIX timestamp", () => {
      const ts = Number(tsVar.getValue())
      expect(ts).toBeGreaterThan(1_700_000_000)
    })
  })

  describe("$isoTimestamp", () => {
    const isoVar = HOPP_SUPPORTED_PREDEFINED_VARIABLES.find(
      (v) => v.key === "$isoTimestamp"
    )!

    it("returns a valid ISO string", () => {
      const iso = isoVar.getValue()
      expect(new Date(iso).toISOString()).toBe(iso)
    })
  })

  describe("$randomInt", () => {
    const intVar = HOPP_SUPPORTED_PREDEFINED_VARIABLES.find(
      (v) => v.key === "$randomInt"
    )!

    it("returns an integer between 0 and 999", () => {
      for (let i = 0; i < 20; i++) {
        const val = Number(intVar.getValue())
        expect(val).toBeGreaterThanOrEqual(0)
        expect(val).toBeLessThan(1000)
        expect(Number.isInteger(val)).toBe(true)
      }
    })
  })

  describe("$randomBoolean", () => {
    const boolVar = HOPP_SUPPORTED_PREDEFINED_VARIABLES.find(
      (v) => v.key === "$randomBoolean"
    )!

    it("returns 'true' or 'false'", () => {
      for (let i = 0; i < 20; i++) {
        const val = boolVar.getValue()
        expect(["true", "false"]).toContain(val)
      }
    })
  })

  describe("$randomHexColor", () => {
    const colorVar = HOPP_SUPPORTED_PREDEFINED_VARIABLES.find(
      (v) => v.key === "$randomHexColor"
    )!

    it("returns a valid hex color", () => {
      const color = colorVar.getValue()
      expect(color).toMatch(/^#[0-9a-f]{6}$/)
    })
  })

  describe("$randomIP", () => {
    const ipVar = HOPP_SUPPORTED_PREDEFINED_VARIABLES.find(
      (v) => v.key === "$randomIP"
    )!

    it("returns a valid IPv4 address", () => {
      const ip = ipVar.getValue()
      const parts = ip.split(".")
      expect(parts).toHaveLength(4)
      for (const part of parts) {
        const num = Number(part)
        expect(num).toBeGreaterThanOrEqual(0)
        expect(num).toBeLessThanOrEqual(255)
      }
    })
  })

  describe("$randomIPV6", () => {
    const ipv6Var = HOPP_SUPPORTED_PREDEFINED_VARIABLES.find(
      (v) => v.key === "$randomIPV6"
    )!

    it("returns 8 colon-separated hex groups", () => {
      const ipv6 = ipv6Var.getValue()
      const groups = ipv6.split(":")
      expect(groups).toHaveLength(8)
    })
  })

  describe("$randomPassword", () => {
    const pwVar = HOPP_SUPPORTED_PREDEFINED_VARIABLES.find(
      (v) => v.key === "$randomPassword"
    )!

    it("returns a 15-character alphanumeric string", () => {
      const pw = pwVar.getValue()
      expect(pw).toHaveLength(15)
      expect(pw).toMatch(/^[A-Za-z0-9]+$/)
    })
  })

  describe("$randomMACAddress", () => {
    const macVar = HOPP_SUPPORTED_PREDEFINED_VARIABLES.find(
      (v) => v.key === "$randomMACAddress"
    )!

    it("returns 6 colon-separated hex pairs", () => {
      const mac = macVar.getValue()
      const parts = mac.split(":")
      expect(parts).toHaveLength(6)
    })
  })
})
