import { describe, it, expect } from "vitest"
import * as E from "fp-ts/Either"
import * as RA from "fp-ts/ReadonlyArray"
import {
  rawKeyValueEntriesToString,
  parseRawKeyValueEntriesE,
  strictParseRawKeyValueEntriesE,
  parseRawKeyValueEntries,
  RawKeyValueEntry,
} from "../rawKeyValue"

describe("rawKeyValueEntriesToString", () => {
  it("serializes active entries", () => {
    const entries: RawKeyValueEntry[] = [
      { key: "Content-Type", value: "application/json", active: true },
    ]
    expect(rawKeyValueEntriesToString(entries)).toBe(
      "Content-Type: application/json"
    )
  })

  it("serializes inactive entries with # prefix", () => {
    const entries: RawKeyValueEntry[] = [
      { key: "X-Custom", value: "disabled", active: false },
    ]
    expect(rawKeyValueEntriesToString(entries)).toBe("# X-Custom: disabled")
  })

  it("serializes multiple entries separated by newlines", () => {
    const entries: RawKeyValueEntry[] = [
      { key: "A", value: "1", active: true },
      { key: "B", value: "2", active: true },
    ]
    expect(rawKeyValueEntriesToString(entries)).toBe("A: 1\nB: 2")
  })

  it("escapes keys containing special chars", () => {
    const entries: RawKeyValueEntry[] = [
      { key: "key:with:colons", value: "val", active: true },
    ]
    const result = rawKeyValueEntriesToString(entries)
    expect(result).toContain('"key:with:colons"')
  })

  it("handles empty entries array", () => {
    expect(rawKeyValueEntriesToString([])).toBe("")
  })
})

describe("parseRawKeyValueEntriesE (tolerant parser)", () => {
  it("parses a simple key-value line", () => {
    const result = parseRawKeyValueEntriesE("key: value")
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      const arr = RA.toArray(result.right)
      expect(arr).toHaveLength(1)
      expect(arr[0]).toMatchObject({
        key: "key",
        value: "value",
        active: true,
      })
    }
  })

  it("parses commented-out entries as inactive", () => {
    const result = parseRawKeyValueEntriesE("# disabled: yes")
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      const arr = RA.toArray(result.right)
      expect(arr).toHaveLength(1)
      expect(arr[0]).toMatchObject({
        key: "disabled",
        value: "yes",
        active: false,
      })
    }
  })

  it("parses multiple lines", () => {
    const input = "A: 1\nB: 2\nC: 3"
    const result = parseRawKeyValueEntriesE(input)
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      const arr = RA.toArray(result.right)
      expect(arr).toHaveLength(3)
      expect(arr[0].key).toBe("A")
      expect(arr[1].key).toBe("B")
      expect(arr[2].key).toBe("C")
    }
  })

  it("handles quoted keys", () => {
    const result = parseRawKeyValueEntriesE('"key:colon": value')
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      const arr = RA.toArray(result.right)
      expect(arr[0].key).toBe("key:colon")
    }
  })

  it("handles empty input", () => {
    const result = parseRawKeyValueEntriesE("")
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      expect(RA.toArray(result.right)).toHaveLength(0)
    }
  })

  it("tolerates lines without colons", () => {
    const result = parseRawKeyValueEntriesE("no-colon-here")
    expect(E.isRight(result)).toBe(true)
  })
})

describe("strictParseRawKeyValueEntriesE", () => {
  it("parses valid key-value pairs", () => {
    const result = strictParseRawKeyValueEntriesE("Accept: text/html")
    expect(E.isRight(result)).toBe(true)
    if (E.isRight(result)) {
      const arr = RA.toArray(result.right)
      expect(arr[0]).toMatchObject({
        key: "Accept",
        value: "text/html",
        active: true,
      })
    }
  })

  it("fails on lines without colons", () => {
    const result = strictParseRawKeyValueEntriesE("no-colon-here")
    expect(E.isLeft(result)).toBe(true)
  })
})

describe("parseRawKeyValueEntries (deprecated)", () => {
  it("returns parsed entries as array", () => {
    const result = parseRawKeyValueEntries("X: Y")
    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({ key: "X", value: "Y", active: true })
  })

  it("returns empty array on parse failure", () => {
    const result = parseRawKeyValueEntries("no-colon")
    expect(Array.isArray(result)).toBe(true)
  })
})

describe("roundtrip: serialize then parse", () => {
  it("roundtrips simple entries", () => {
    const entries: RawKeyValueEntry[] = [
      { key: "Host", value: "example.com", active: true },
      { key: "Accept", value: "application/json", active: true },
    ]
    const serialized = rawKeyValueEntriesToString(entries)
    const parsed = parseRawKeyValueEntriesE(serialized)
    expect(E.isRight(parsed)).toBe(true)
    if (E.isRight(parsed)) {
      const arr = RA.toArray(parsed.right)
      expect(arr).toHaveLength(2)
      expect(arr[0]).toMatchObject({ key: "Host", value: "example.com", active: true })
      expect(arr[1]).toMatchObject({ key: "Accept", value: "application/json", active: true })
    }
  })
})
