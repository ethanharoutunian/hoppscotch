import { describe, it, expect } from "vitest"
import { GlobalEnvironment } from "../global-environment"

describe("GlobalEnvironment versioned entity", () => {
  it("parses a valid V2 global environment", () => {
    const input = {
      v: 2,
      variables: [
        { key: "GLOBAL_KEY", initialValue: "init", currentValue: "current", secret: false },
      ],
    }
    const result = GlobalEnvironment.safeParse(input)
    expect(result.type).toBe("ok")
    if (result.type === "ok") {
      expect(result.value.v).toBe(2)
      expect(result.value.variables).toHaveLength(1)
    }
  })

  it("migrates a V0 global environment (array format) to V2", () => {
    const v0 = [{ key: "OLD", value: "val", secret: false }]
    const result = GlobalEnvironment.safeParse(v0)
    expect(result.type).toBe("ok")
    if (result.type === "ok") {
      expect(result.value.v).toBe(2)
      expect(result.value.variables[0]).toMatchObject({
        key: "OLD",
        initialValue: "val",
        currentValue: "val",
        secret: false,
      })
    }
  })

  it("migrates a V1 global environment to V2", () => {
    const v1 = {
      v: 1,
      variables: [{ key: "V1_KEY", value: "v1val", secret: false }],
    }
    const result = GlobalEnvironment.safeParse(v1)
    expect(result.type).toBe("ok")
    if (result.type === "ok") {
      expect(result.value.v).toBe(2)
      expect(result.value.variables[0]).toMatchObject({
        key: "V1_KEY",
        initialValue: "v1val",
        currentValue: "v1val",
        secret: false,
      })
    }
  })

  it("rejects invalid data", () => {
    const result = GlobalEnvironment.safeParse({ invalid: true })
    expect(result.type).toBe("err")
  })

  it("handles empty variables array", () => {
    const input = {
      v: 2,
      variables: [],
    }
    const result = GlobalEnvironment.safeParse(input)
    expect(result.type).toBe("ok")
    if (result.type === "ok") {
      expect(result.value.variables).toEqual([])
    }
  })

  it("handles multiple variables", () => {
    const input = {
      v: 2,
      variables: [
        { key: "A", initialValue: "1", currentValue: "1", secret: false },
        { key: "B", initialValue: "2", currentValue: "2", secret: true },
      ],
    }
    const result = GlobalEnvironment.safeParse(input)
    expect(result.type).toBe("ok")
    if (result.type === "ok") {
      expect(result.value.variables).toHaveLength(2)
      expect(result.value.variables[1].secret).toBe(true)
    }
  })
})
