import { describe, it, expect } from "vitest"
import * as S from "fp-ts/string"
import {
  undefinedEq,
  mapThenEq,
  stringCaseInsensitiveEq,
  lodashIsEqualEq,
} from "../utils/eq"
import { recordUpdate } from "../utils/record"
import { generateUniqueRefId } from "../utils/collection"

describe("undefinedEq", () => {
  const eq = undefinedEq(S.Eq)

  it("returns true for equal non-undefined values", () => {
    expect(eq.equals("hello", "hello")).toBe(true)
  })

  it("returns false for different non-undefined values", () => {
    expect(eq.equals("a", "b")).toBe(false)
  })

  it("returns true for both undefined", () => {
    expect(eq.equals(undefined, undefined)).toBe(true)
  })

  it("returns false when one is undefined", () => {
    expect(eq.equals("a", undefined)).toBe(false)
    expect(eq.equals(undefined, "a")).toBe(false)
  })
})

describe("mapThenEq", () => {
  const lengthEq = mapThenEq(
    (s: string) => s.length,
    { equals: (a: number, b: number) => a === b }
  )

  it("returns true when mapped values are equal", () => {
    expect(lengthEq.equals("abc", "xyz")).toBe(true)
  })

  it("returns false when mapped values differ", () => {
    expect(lengthEq.equals("ab", "xyz")).toBe(false)
  })
})

describe("stringCaseInsensitiveEq", () => {
  it("returns true for same-case strings", () => {
    expect(stringCaseInsensitiveEq.equals("hello", "hello")).toBe(true)
  })

  it("returns true for different-case strings", () => {
    expect(stringCaseInsensitiveEq.equals("Hello", "hELLO")).toBe(true)
  })

  it("returns false for different strings", () => {
    expect(stringCaseInsensitiveEq.equals("abc", "def")).toBe(false)
  })
})

describe("lodashIsEqualEq", () => {
  it("returns true for deeply equal objects", () => {
    expect(
      lodashIsEqualEq.equals({ a: { b: 1 } }, { a: { b: 1 } })
    ).toBe(true)
  })

  it("returns false for different objects", () => {
    expect(
      lodashIsEqualEq.equals({ a: 1 }, { a: 2 })
    ).toBe(false)
  })

  it("returns true for equal arrays", () => {
    expect(lodashIsEqualEq.equals([1, 2, 3], [1, 2, 3])).toBe(true)
  })

  it("returns false for different arrays", () => {
    expect(lodashIsEqualEq.equals([1, 2], [1, 3])).toBe(false)
  })
})

describe("recordUpdate", () => {
  it("updates a single field with a mapping function", () => {
    const record = { name: "hello", age: 30 }
    const updater = recordUpdate<typeof record, "name", string>("name", (s) => s.toUpperCase())
    const result = updater(record)
    expect(result.name).toBe("HELLO")
    expect(result.age).toBe(30)
  })

  it("can change the type of a field", () => {
    const record = { count: "5" }
    const updater = recordUpdate<typeof record, "count", number>("count", (s) => parseInt(s, 10))
    const result = updater(record)
    expect(result.count).toBe(5)
  })

  it("preserves other fields", () => {
    const record = { a: 1, b: 2, c: 3 }
    const updater = recordUpdate<typeof record, "b", number>("b", (n) => n * 10)
    const result = updater(record)
    expect(result).toEqual({ a: 1, b: 20, c: 3 })
  })
})

describe("generateUniqueRefId", () => {
  it("generates an ID with the given prefix", () => {
    const id = generateUniqueRefId("req")
    expect(id.startsWith("req_")).toBe(true)
  })

  it("generates an ID with empty prefix", () => {
    const id = generateUniqueRefId("")
    expect(id.startsWith("_")).toBe(true)
  })

  it("generates an ID with default prefix", () => {
    const id = generateUniqueRefId()
    expect(id.startsWith("_")).toBe(true)
  })

  it("generates unique IDs", () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateUniqueRefId("test")))
    expect(ids.size).toBe(100)
  })

  it("contains a UUID-like component", () => {
    const id = generateUniqueRefId("x")
    const parts = id.split("_")
    expect(parts.length).toBeGreaterThanOrEqual(3)
  })
})
