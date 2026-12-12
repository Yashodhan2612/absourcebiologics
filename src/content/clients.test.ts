import { describe, it, expect } from "vitest";
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { clients } from "./clients";

/**
 * The customer logo wall renders from this list and nothing else, so these
 * pin the ways it can go quietly wrong: a path with no file behind it (a
 * broken image in a moving row), a file nothing shows, a duplicate that makes
 * the same company appear twice, or a logo that is too heavy to ship eagerly.
 */
const DIR = path.resolve(__dirname, "../../public/assets/customers");

describe("customer logos", () => {
  it("lists every logo the client supplied", () => {
    expect(clients).toHaveLength(47);
  });

  it("points each entry at a real file, once", () => {
    const logos = clients.map((c) => c.logo);
    expect(new Set(logos).size).toBe(logos.length);
    for (const logo of logos) {
      expect(logo).toMatch(/^\/assets\/customers\/logo-\d{2}\.webp$/);
      expect(existsSync(path.join(__dirname, "../../public", logo)), logo).toBe(true);
    }
  });

  it("commits no logo that nothing shows", () => {
    const shown = new Set(clients.map((c) => path.basename(c.logo)));
    for (const file of readdirSync(DIR)) expect(shown.has(file), `${file} is unused`).toBe(true);
  });

  it("gives every logo alt text, and never guesses at an unreadable one", () => {
    for (const c of clients) expect(c.name.trim().length, c.logo).toBeGreaterThan(1);
    // Two logos carry no legible name; they must say so rather than invent one.
    expect(clients.filter((c) => c.name === "Customer logo")).toHaveLength(2);
  });

  it("does not name the same company twice", () => {
    const named = clients.map((c) => c.name).filter((n) => n !== "Customer logo");
    expect(new Set(named).size).toBe(named.length);
  });

  it("keeps each file small enough to load eagerly", () => {
    for (const c of clients) {
      const bytes = statSync(path.join(__dirname, "../../public", c.logo)).size;
      expect(bytes, c.logo).toBeLessThan(60_000);
    }
  });
});
