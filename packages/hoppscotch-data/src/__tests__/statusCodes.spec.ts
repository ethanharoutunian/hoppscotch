import { describe, it, expect } from "vitest"
import { StatusCodes } from "../utils/statusCodes"

describe("StatusCodes", () => {
  it("is a non-empty object", () => {
    expect(Object.keys(StatusCodes).length).toBeGreaterThan(0)
  })

  it("contains standard 1xx informational codes", () => {
    expect(StatusCodes[100]).toBe("Continue")
    expect(StatusCodes[101]).toBe("Switching Protocols")
  })

  it("contains standard 2xx success codes", () => {
    expect(StatusCodes[200]).toBe("OK")
    expect(StatusCodes[201]).toBe("Created")
    expect(StatusCodes[204]).toBe("No Content")
  })

  it("contains standard 3xx redirection codes", () => {
    expect(StatusCodes[301]).toBe("Moved Permanently")
    expect(StatusCodes[302]).toBe("Found")
    expect(StatusCodes[304]).toBe("Not Modified")
  })

  it("contains standard 4xx client error codes", () => {
    expect(StatusCodes[400]).toBe("Bad Request")
    expect(StatusCodes[401]).toBe("Unauthorized")
    expect(StatusCodes[403]).toBe("Forbidden")
    expect(StatusCodes[404]).toBe("Not Found")
    expect(StatusCodes[405]).toBe("Method Not Allowed")
    expect(StatusCodes[429]).toBe("Too Many Requests")
  })

  it("contains standard 5xx server error codes", () => {
    expect(StatusCodes[500]).toBe("Internal Server Error")
    expect(StatusCodes[502]).toBe("Bad Gateway")
    expect(StatusCodes[503]).toBe("Service Unavailable")
    expect(StatusCodes[504]).toBe("Gateway Timeout")
  })

  it("all values are non-empty strings", () => {
    for (const [code, name] of Object.entries(StatusCodes)) {
      expect(typeof name).toBe("string")
      expect(name.length).toBeGreaterThan(0)
    }
  })

  it("all keys are numeric status codes", () => {
    for (const code of Object.keys(StatusCodes)) {
      const num = Number(code)
      expect(Number.isInteger(num)).toBe(true)
      expect(num).toBeGreaterThanOrEqual(100)
      expect(num).toBeLessThan(600)
    }
  })
})
