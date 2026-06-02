import { describe, it, expect } from "vitest"
import {
  HoppGQLRequest,
  GQL_REQ_SCHEMA_VERSION,
  getDefaultGQLRequest,
  makeGQLRequest,
  translateToGQLRequest,
} from "../graphql"

describe("HoppGQLRequest versioned entity", () => {
  it("parses a valid latest-version request", () => {
    const req = getDefaultGQLRequest()
    const result = HoppGQLRequest.safeParse(req)
    expect(result.type).toBe("ok")
    if (result.type === "ok") {
      expect(result.value.v).toBe(GQL_REQ_SCHEMA_VERSION)
    }
  })

  it("rejects invalid data", () => {
    const result = HoppGQLRequest.safeParse({ garbage: true })
    expect(result.type).toBe("err")
  })

  it("schema version constant is 9", () => {
    expect(GQL_REQ_SCHEMA_VERSION).toBe(9)
  })
})

describe("getDefaultGQLRequest", () => {
  it("returns a valid request with defaults", () => {
    const req = getDefaultGQLRequest()
    expect(req.v).toBe(GQL_REQ_SCHEMA_VERSION)
    expect(req.name).toBe("Untitled")
    expect(req.url).toBe("https://echo.hoppscotch.io/graphql")
    expect(req.headers).toEqual([])
    expect(req.auth).toEqual({ authType: "inherit", authActive: true })
    expect(req.query).toContain("query Request")
    expect(req.variables).toContain('"id"')
  })
})

describe("makeGQLRequest", () => {
  it("sets the version automatically", () => {
    const req = makeGQLRequest({
      name: "Test GQL",
      url: "https://api.example.com/graphql",
      headers: [],
      variables: "{}",
      query: "{ ping }",
      auth: { authType: "none", authActive: true },
    })
    expect(req.v).toBe(GQL_REQ_SCHEMA_VERSION)
    expect(req.name).toBe("Test GQL")
  })
})

describe("translateToGQLRequest", () => {
  it("translates a valid GQL request", () => {
    const req = getDefaultGQLRequest()
    const result = translateToGQLRequest(req)
    expect(result.v).toBe(GQL_REQ_SCHEMA_VERSION)
  })

  it("returns default request for invalid input", () => {
    const result = translateToGQLRequest({ garbage: true })
    expect(result.v).toBe(GQL_REQ_SCHEMA_VERSION)
    expect(result.name).toBe("Untitled")
  })
})
