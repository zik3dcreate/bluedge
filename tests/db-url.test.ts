import { describe, expect, it } from "vitest";
import { isUnreachable, unusableDatabaseUrl } from "../scripts/db-url.mjs";

describe("unusableDatabaseUrl (vercel-build migration guard)", () => {
  it("skips missing, invalid and placeholder URLs", () => {
    expect(unusableDatabaseUrl(undefined)).toMatch(/not set/);
    expect(unusableDatabaseUrl("")).toMatch(/not set/);
    expect(unusableDatabaseUrl("not a url")).toMatch(/not a valid URL/);
    expect(unusableDatabaseUrl("postgresql://user:password@host:5432/db")).toMatch(/"host"/);
    expect(unusableDatabaseUrl("postgresql://u:p@localhost:5432/db")).toMatch(/"localhost"/);
    expect(unusableDatabaseUrl("postgres://u:p@db.example.com/db")).toMatch(/placeholder/);
    expect(unusableDatabaseUrl("postgresql://u:p@ep-xxxx.region.aws.neon.tech/db")).toMatch(
      /placeholder/,
    );
    expect(unusableDatabaseUrl("postgresql://u:p@your-project.neon.tech/db")).toMatch(
      /placeholder/,
    );
  });

  it("migrates real database URLs", () => {
    expect(
      unusableDatabaseUrl("postgresql://u:p@ep-cool-name-123.eu-central-1.aws.neon.tech/db"),
    ).toBeNull();
    expect(unusableDatabaseUrl("postgres://u:p@db.abcdefgh.supabase.co:5432/postgres")).toBeNull();
  });

  it("recognises an unreachable server in Prisma's output", () => {
    expect(isUnreachable("Error: P1001: Can't reach database server at `x:5432`")).toBe(true);
    expect(isUnreachable("Error: P1002: The database server was reached but timed out")).toBe(true);
    expect(isUnreachable("Error: P3009 migrate found failed migrations")).toBe(false);
    expect(isUnreachable("Error: P1000: Authentication failed")).toBe(false);
  });
});
