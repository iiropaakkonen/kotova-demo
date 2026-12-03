import { describe, it, expect } from "vitest";
import { validateSwap } from "./validation";
import { employees, shifts } from "./spoofData";

function getShift(id: string) {
  const shift = shifts.find((s) => s.id === id);
  if (!shift) throw new Error(`Vuoroa ${id} ei löytynyt`);
  return shift;
}

describe("validateSwap", () => {
  it("hyväksyy vaihdon, jossa ei ole ongelmia", () => {
    const result = validateSwap(getShift("sh1"), getShift("sh8"), employees, shifts);

    expect(result.status).toBe("ok");
    expect(result.issues).toHaveLength(0);
  });

  it("estää vaihdon, jossa vuorot menisivät päällekkäin", () => {
    //päällekkäiset vuorot to ja pe
    const result = validateSwap(getShift("sh11"), getShift("sh14"), employees, shifts);

    expect(result.status).toBe("error");
    expect(result.issues.some((i) => i.severity === "error")).toBe(true);
  });

  it("varoittaa, kun lepoaika jää alle 11h", () => {
    //iltavuorosta aamuvuoroon, lepoaika 8h
    const result = validateSwap(getShift("sh9"), getShift("sh15"), employees, shifts);

    expect(result.status).toBe("warning");
    expect(result.issues).toHaveLength(1);
    expect(result.issues[0].severity).toBe("warning");
  });

  it("estää vaihdon, jos vuorot kuuluvat samalle työntekijälle", () => {
    //saman työntekijän vuorot, ei voi vaihtaa
    const result = validateSwap(getShift("sh1"), getShift("sh16"), employees, shifts);

    expect(result.status).toBe("error");
  });
});