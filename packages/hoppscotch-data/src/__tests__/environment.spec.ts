import { describe, it, expect } from "vitest"
import * as E from "fp-ts/Either"
import {
  Environment,
  EnvironmentSchemaVersion,
  parseBodyEnvVariablesE,
  parseBodyEnvVariables,
  parseTemplateStringE,
  parseTemplateString,
  translateToNewEnvironmentVariables,
  translateToNewEnvironment,
} from "../environment"

describe("Environment versioned entity", () => {
  it("parses a valid V2 environment", () => {
    const input = {
      v: 2,
      id: "env-1",
      name: "My Env",
      variables: [
        { key: "HOST", initialValue: "localhost", currentValue: "localhost", secret: false },
      ],
    }
    const result = Environment.safeParse(input)
    expect(result.type).toBe("ok")
    if (result.type === "ok") {
      expect(result.value.v).toBe(2)
      expect(result.value.name).toBe("My Env")
    }
  })

  it("migrates a V0 environment to V2", () => {
    const v0 = {
      name: "Legacy",
      variables: [{ key: "TOKEN", value: "abc" }],
    }
    const result = Environment.safeParse(v0)
    expect(result.type).toBe("ok")
    if (result.type === "ok") {
      expect(result.value.v).toBe(2)
      expect(result.value.variables[0]).toMatchObject({
        key: "TOKEN",
        initialValue: "abc",
        currentValue: "abc",
        secret: false,
      })
    }
  })

  it("migrates a V1 environment to V2", () => {
    const v1 = {
      v: 1,
      id: "env-v1",
      name: "V1 Env",
      variables: [{ key: "API_KEY", value: "secret123", secret: false }],
    }
    const result = Environment.safeParse(v1)
    expect(result.type).toBe("ok")
    if (result.type === "ok") {
      expect(result.value.v).toBe(2)
      expect(result.value.variables[0]).toMatchObject({
        key: "API_KEY",
        initialValue: "secret123",
        currentValue: "secret123",
        secret: false,
      })
    }
  })

  it("rejects invalid data", () => {
    const result = Environment.safeParse({ invalid: true })
    expect(result.type).toBe("err")
  })

  it("exposes correct schema version constant", () => {
    expect(EnvironmentSchemaVersion).toBe(2)
  })
})

describe("parseBodyEnvVariablesE", () => {
  const env: Environment["variables"] = [
    { key: "HOST", initialValue: "localhost", currentValue: "example.com", secret: false },
    { key: "PORT", initialValue: "3000", currentValue: "8080", secret: false },
  ]

  it("replaces a single variable", () => {
    const result = parseBodyEnvVariablesE("http://<<HOST>>:<<PORT>>", env)
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      expect(result.right).toBe("http://example.com:8080")
    }
  })

  it("returns unchanged string when no variables match", () => {
    const result = parseBodyEnvVariablesE("no-vars-here", env)
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      expect(result.right).toBe("no-vars-here")
    }
  })

  it("detects loop when unmatched placeholder persists", () => {
    const result = parseBodyEnvVariablesE("<<UNKNOWN>>", env)
    expect(E.isLeft(result)).toBe(true)
  })

  it("handles recursive expansion up to the limit", () => {
    const recursiveEnv: Environment["variables"] = [
      { key: "A", initialValue: "", currentValue: "<<B>>", secret: false },
      { key: "B", initialValue: "", currentValue: "resolved", secret: false },
    ]
    const result = parseBodyEnvVariablesE("<<A>>", recursiveEnv)
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      expect(result.right).toBe("resolved")
    }
  })

  it("returns Left on infinite loop expansion", () => {
    const loopEnv: Environment["variables"] = [
      { key: "A", initialValue: "", currentValue: "<<B>>", secret: false },
      { key: "B", initialValue: "", currentValue: "<<A>>", secret: false },
    ]
    const result = parseBodyEnvVariablesE("<<A>>", loopEnv)
    expect(E.isLeft(result)).toBe(true)
  })

  it("handles empty string body", () => {
    const result = parseBodyEnvVariablesE("", env)
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      expect(result.right).toBe("")
    }
  })
})

describe("parseBodyEnvVariables (deprecated)", () => {
  it("returns the body on loop (falls back)", () => {
    const loopEnv: Environment["variables"] = [
      { key: "A", initialValue: "", currentValue: "<<B>>", secret: false },
      { key: "B", initialValue: "", currentValue: "<<A>>", secret: false },
    ]
    const result = parseBodyEnvVariables("<<A>>", loopEnv)
    expect(result).toBe("<<A>>")
  })
})

describe("parseTemplateStringE", () => {
  const vars: Environment["variables"] = [
    { key: "NAME", initialValue: "init", currentValue: "world", secret: false },
    { key: "SECRET_VAR", initialValue: "s", currentValue: "hunter2", secret: true },
  ]

  it("replaces variables in a template string", () => {
    const result = parseTemplateStringE("Hello <<NAME>>!", vars)
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      expect(result.right).toBe("Hello world!")
    }
  })

  it("returns empty string for unmatched variables", () => {
    const result = parseTemplateStringE("<<MISSING>>", vars)
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      expect(result.right).toBe("")
    }
  })

  it("masks secret variables when maskValue=true", () => {
    const result = parseTemplateStringE("pw=<<SECRET_VAR>>", vars, true)
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      expect(result.right).toBe("pw=*******")
    }
  })

  it("shows key for secret variables when showKeyIfSecret=true", () => {
    const result = parseTemplateStringE("pw=<<SECRET_VAR>>", vars, false, true)
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      expect(result.right).toBe("pw=<<SECRET_VAR>>")
    }
  })

  it("handles null/undefined string gracefully", () => {
    const result = parseTemplateStringE("", vars)
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      expect(result.right).toBe("")
    }
  })

  it("handles null/undefined variables gracefully", () => {
    const result = parseTemplateStringE("hello", null as any)
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      expect(result.right).toBe("hello")
    }
  })
})

describe("parseTemplateString (deprecated)", () => {
  it("resolves normally", () => {
    const vars: Environment["variables"] = [
      { key: "X", initialValue: "", currentValue: "42", secret: false },
    ]
    expect(parseTemplateString("<<X>>", vars)).toBe("42")
  })
})

describe("translateToNewEnvironmentVariables", () => {
  it("converts a legacy variable with 'value'", () => {
    const result = translateToNewEnvironmentVariables({
      key: "API",
      value: "test",
    })
    expect(result).toEqual({
      key: "API",
      initialValue: "test",
      currentValue: "test",
      secret: false,
    })
  })

  it("preserves initialValue and currentValue if present", () => {
    const result = translateToNewEnvironmentVariables({
      key: "K",
      initialValue: "a",
      currentValue: "b",
      secret: true,
    })
    expect(result).toEqual({
      key: "K",
      initialValue: "a",
      currentValue: "b",
      secret: true,
    })
  })

  it("defaults to empty strings and false secret", () => {
    const result = translateToNewEnvironmentVariables({ key: "EMPTY" })
    expect(result).toEqual({
      key: "EMPTY",
      initialValue: "",
      currentValue: "",
      secret: false,
    })
  })
})

describe("translateToNewEnvironment", () => {
  it("returns a V2 environment as-is", () => {
    const env = {
      v: 2,
      id: "env-1",
      name: "Test",
      variables: [
        { key: "A", initialValue: "1", currentValue: "2", secret: false },
      ],
    }
    const result = translateToNewEnvironment(env)
    expect(result).toEqual(env)
  })

  it("translates a legacy environment", () => {
    const legacy = {
      name: "Old",
      variables: [{ key: "X", value: "val" }],
    }
    const result = translateToNewEnvironment(legacy)
    expect(result.v).toBe(EnvironmentSchemaVersion)
    expect(result.name).toBe("Old")
    expect(result.variables[0]).toEqual({
      key: "X",
      initialValue: "val",
      currentValue: "val",
      secret: false,
    })
  })

  it("defaults name to 'Untitled' when missing", () => {
    const result = translateToNewEnvironment({})
    expect(result.name).toBe("Untitled")
    expect(result.variables).toEqual([])
  })
})
