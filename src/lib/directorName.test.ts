import { describe, expect, it } from "vitest";
import { sameDirectorName } from "./directorName";

describe("sameDirectorName", () => {
  it("matches the agenda spelling with the account name", () => {
    expect(sameDirectorName("Roosevelt Martínez", "Roosevelt Martinez")).toBe(true);
    expect(sameDirectorName("Armando Noel", "Armando Noel Charle")).toBe(true);
    expect(sameDirectorName("Keyla yanira medrano medrano ", "Keyla Medrano")).toBe(true);
  });

  it("does not match other directors or group labels", () => {
    expect(sameDirectorName("Armando Noel", "Denny Alberto Santana")).toBe(false);
    expect(sameDirectorName("David Santana", "Denny Alberto Santana")).toBe(false);
    expect(sameDirectorName("Armando Noel", "TODOS")).toBe(false);
    expect(sameDirectorName("", "")).toBe(false);
  });
});
