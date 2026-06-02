import { describe, it, expect } from "vitest"
import {
  HoppCollection,
  CollectionSchemaVersion,
  makeCollection,
  translateToNewRESTCollection,
  translateToNewGQLCollection,
} from "../collection"

describe("HoppCollection versioned entity", () => {
  it("parses a valid latest-version collection", () => {
    const coll = makeCollection({
      name: "Test Collection",
      folders: [],
      requests: [],
      auth: { authType: "inherit", authActive: true },
      headers: [],
      variables: [],
    })
    const result = HoppCollection.safeParse(coll)
    expect(result.type).toBe("ok")
    if (result.type === "ok") {
      expect(result.value.v).toBe(CollectionSchemaVersion)
      expect(result.value.name).toBe("Test Collection")
    }
  })

  it("rejects invalid data", () => {
    const result = HoppCollection.safeParse({ invalid: true })
    expect(result.type).toBe("err")
  })

  it("schema version constant is 10", () => {
    expect(CollectionSchemaVersion).toBe(10)
  })
})

describe("makeCollection", () => {
  it("sets the version automatically", () => {
    const coll = makeCollection({
      name: "My Collection",
      folders: [],
      requests: [],
      auth: { authType: "none", authActive: true },
      headers: [],
      variables: [],
    })
    expect(coll.v).toBe(CollectionSchemaVersion)
    expect(coll.name).toBe("My Collection")
  })

  it("generates a _ref_id if none is provided", () => {
    const coll = makeCollection({
      name: "No Ref",
      folders: [],
      requests: [],
      auth: { authType: "inherit", authActive: true },
      headers: [],
      variables: [],
    })
    expect(coll._ref_id).toBeDefined()
    expect(coll._ref_id!.startsWith("coll_")).toBe(true)
  })

  it("preserves provided _ref_id", () => {
    const coll = makeCollection({
      name: "With Ref",
      folders: [],
      requests: [],
      auth: { authType: "inherit", authActive: true },
      headers: [],
      variables: [],
      _ref_id: "custom-ref-id",
    })
    expect(coll._ref_id).toBe("custom-ref-id")
  })
})

describe("translateToNewRESTCollection", () => {
  it("translates a minimal legacy collection", () => {
    const legacy = { name: "Legacy REST" }
    const result = translateToNewRESTCollection(legacy)
    expect(result.v).toBe(CollectionSchemaVersion)
    expect(result.name).toBe("Legacy REST")
    expect(result.folders).toEqual([])
    expect(result.requests).toEqual([])
  })

  it("defaults name to 'Untitled' when missing", () => {
    const result = translateToNewRESTCollection({})
    expect(result.name).toBe("Untitled")
  })

  it("preserves id and _ref_id from input", () => {
    const input = {
      name: "Test",
      id: "coll-123",
      _ref_id: "ref-456",
    }
    const result = translateToNewRESTCollection(input)
    expect(result.id).toBe("coll-123")
    expect(result._ref_id).toBe("ref-456")
  })

  it("recursively translates nested folders", () => {
    const input = {
      name: "Parent",
      folders: [
        { name: "Child", folders: [], requests: [] },
      ],
      requests: [],
    }
    const result = translateToNewRESTCollection(input)
    expect(result.folders).toHaveLength(1)
    expect(result.folders[0].v).toBe(CollectionSchemaVersion)
    expect(result.folders[0].name).toBe("Child")
  })

  it("sets default auth and headers", () => {
    const result = translateToNewRESTCollection({ name: "Test" })
    expect(result.auth).toEqual({ authType: "inherit", authActive: true })
    expect(result.headers).toEqual([])
  })
})

describe("translateToNewGQLCollection", () => {
  it("translates a minimal legacy GQL collection", () => {
    const legacy = { name: "Legacy GQL" }
    const result = translateToNewGQLCollection(legacy)
    expect(result.v).toBe(CollectionSchemaVersion)
    expect(result.name).toBe("Legacy GQL")
  })

  it("defaults name to 'Untitled' when missing", () => {
    const result = translateToNewGQLCollection({})
    expect(result.name).toBe("Untitled")
  })

  it("recursively translates nested folders", () => {
    const input = {
      name: "GQL Parent",
      folders: [
        { name: "GQL Child", folders: [], requests: [] },
      ],
      requests: [],
    }
    const result = translateToNewGQLCollection(input)
    expect(result.folders).toHaveLength(1)
    expect(result.folders[0].name).toBe("GQL Child")
  })
})
