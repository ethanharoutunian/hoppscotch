import { describe, it, expect } from "vitest"
import {
  HoppRESTRequest,
  RESTReqSchemaVersion,
  getDefaultRESTRequest,
  makeRESTRequest,
  isEqualHoppRESTRequest,
  isHoppRESTRequest,
  safelyExtractRESTRequest,
  translateToNewRequest,
} from "../rest"

describe("HoppRESTRequest versioned entity", () => {
  it("parses a valid latest-version request", () => {
    const req = getDefaultRESTRequest()
    const result = HoppRESTRequest.safeParse(req)
    expect(result.type).toBe("ok")
    if (result.type === "ok") {
      expect(result.value.v).toBe(RESTReqSchemaVersion)
    }
  })

  it("rejects completely invalid data", () => {
    const result = HoppRESTRequest.safeParse({ random: "stuff" })
    expect(result.type).toBe("err")
  })

  it("schema version constant is '16'", () => {
    expect(RESTReqSchemaVersion).toBe("16")
  })
})

describe("getDefaultRESTRequest", () => {
  it("returns a valid request with defaults", () => {
    const req = getDefaultRESTRequest()
    expect(req.v).toBe(RESTReqSchemaVersion)
    expect(req.method).toBe("GET")
    expect(req.endpoint).toBe("https://echo.hoppscotch.io")
    expect(req.name).toBe("Untitled")
    expect(req.params).toEqual([])
    expect(req.headers).toEqual([])
    expect(req.auth).toEqual({ authType: "inherit", authActive: true })
    expect(req.body).toEqual({ contentType: null, body: null })
    expect(req.preRequestScript).toBe("")
    expect(req.testScript).toBe("")
    expect(req.requestVariables).toEqual([])
    expect(req.responses).toEqual({})
  })

  it("generates unique _ref_id on each call", () => {
    const a = getDefaultRESTRequest()
    const b = getDefaultRESTRequest()
    expect(a._ref_id).not.toBe(b._ref_id)
  })
})

describe("makeRESTRequest", () => {
  it("sets the version automatically", () => {
    const req = makeRESTRequest({
      endpoint: "https://test.com",
      name: "Test",
      params: [],
      headers: [],
      method: "POST",
      auth: { authType: "none", authActive: true },
      preRequestScript: "",
      testScript: "",
      body: { contentType: null, body: null },
      requestVariables: [],
      responses: {},
    })
    expect(req.v).toBe(RESTReqSchemaVersion)
  })

  it("preserves provided _ref_id", () => {
    const req = makeRESTRequest({
      _ref_id: "custom-ref",
      endpoint: "https://test.com",
      name: "Test",
      params: [],
      headers: [],
      method: "GET",
      auth: { authType: "none", authActive: true },
      preRequestScript: "",
      testScript: "",
      body: { contentType: null, body: null },
      requestVariables: [],
      responses: {},
    })
    expect(req._ref_id).toBe("custom-ref")
  })
})

describe("isEqualHoppRESTRequest", () => {
  it("returns true for identical requests", () => {
    const req = getDefaultRESTRequest()
    expect(isEqualHoppRESTRequest(req, { ...req })).toBe(true)
  })

  it("returns false when endpoints differ", () => {
    const a = getDefaultRESTRequest()
    const b = { ...a, endpoint: "https://other.com" }
    expect(isEqualHoppRESTRequest(a, b)).toBe(false)
  })

  it("returns false when methods differ", () => {
    const a = getDefaultRESTRequest()
    const b = { ...a, method: "POST" }
    expect(isEqualHoppRESTRequest(a, b)).toBe(false)
  })

  it("ignores empty headers/params for equality", () => {
    const a = getDefaultRESTRequest()
    const b = {
      ...a,
      headers: [{ key: "", value: "", active: true, description: "" }],
      params: [{ key: "", value: "", active: true, description: "" }],
    }
    expect(isEqualHoppRESTRequest(a, b)).toBe(true)
  })
})

describe("isHoppRESTRequest", () => {
  it("returns true for a valid request", () => {
    const req = getDefaultRESTRequest()
    expect(isHoppRESTRequest(req)).toBe(true)
  })

  it("returns false for invalid data", () => {
    expect(isHoppRESTRequest({ foo: "bar" })).toBe(false)
  })
})

describe("safelyExtractRESTRequest", () => {
  it("extracts fields from a partial object", () => {
    const defaultReq = getDefaultRESTRequest()
    const partial = {
      name: "Extracted",
      method: "POST",
      endpoint: "https://extracted.com",
    }
    const result = safelyExtractRESTRequest(partial, defaultReq)
    expect(result.name).toBe("Extracted")
    expect(result.method).toBe("POST")
    expect(result.endpoint).toBe("https://extracted.com")
    expect(result.auth).toEqual(defaultReq.auth)
  })

  it("returns default when input is null", () => {
    const defaultReq = getDefaultRESTRequest()
    const result = safelyExtractRESTRequest(null, defaultReq)
    expect(result.name).toBe(defaultReq.name)
  })

  it("returns default when input is not an object", () => {
    const defaultReq = getDefaultRESTRequest()
    const result = safelyExtractRESTRequest("string", defaultReq)
    expect(result.endpoint).toBe(defaultReq.endpoint)
  })

  it("extracts valid body", () => {
    const defaultReq = getDefaultRESTRequest()
    const partial = {
      body: { contentType: "application/json", body: '{"a":1}' },
    }
    const result = safelyExtractRESTRequest(partial, defaultReq)
    expect(result.body.contentType).toBe("application/json")
  })

  it("extracts valid auth", () => {
    const defaultReq = getDefaultRESTRequest()
    const partial = {
      auth: { authType: "none", authActive: false },
    }
    const result = safelyExtractRESTRequest(partial, defaultReq)
    expect(result.auth).toEqual({ authType: "none", authActive: false })
  })
})

describe("translateToNewRequest", () => {
  it("translates a valid older version", () => {
    const req = getDefaultRESTRequest()
    const result = translateToNewRequest(req)
    expect(result.v).toBe(RESTReqSchemaVersion)
  })

  it("returns default request for invalid input", () => {
    const result = translateToNewRequest({ garbage: true })
    expect(result.method).toBe("GET")
    expect(result.v).toBe(RESTReqSchemaVersion)
  })
})
