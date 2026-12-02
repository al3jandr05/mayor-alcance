import { describe, expect, it } from "vitest";
import { isValidEmail, isValidPhone } from "./validation";

describe("isValidEmail", () => {
  it("accepts a complete address and rejects malformed addresses", () => {
    expect(isValidEmail("contacto@empresa.com")).toBe(true);
    expect(isValidEmail("contacto@empresa")).toBe(false);
    expect(isValidEmail("contacto empresa.com")).toBe(false);
  });
});

describe("isValidPhone", () => {
  it("accepts formatted international numbers and rejects invalid lengths or characters", () => {
    expect(isValidPhone("+591 7123-4567")).toBe(true);
    expect(isValidPhone("123456")).toBe(false);
    expect(isValidPhone("12345678abc")).toBe(false);
    expect(isValidPhone("123+45678")).toBe(false);
  });
});
