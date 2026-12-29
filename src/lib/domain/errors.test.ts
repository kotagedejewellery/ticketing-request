import { describe, expect, it } from "vitest";

import { userInputSchema } from "./auth";
import { getPublicErrorMessage, RuleError } from "./errors";

describe("pesan error untuk pengguna", () => {
  it("menyebut sebab penolakan, tetapi tidak membocorkan error internal", () => {
    expect(getPublicErrorMessage(new RuleError("Username sudah digunakan."), "Gagal.")).toBe("Username sudah digunakan.");
    expect(getPublicErrorMessage(new Error("invalid_grant: service account"), "Gagal.")).toBe("Gagal.");
  });

  it("menjelaskan isian pengguna yang tidak valid dalam bahasa Indonesia", () => {
    const explain = (input: object) => getPublicErrorMessage(userInputSchema.safeParse({ username: "budi", name: "Budi", role: "engineer", password: "password-panjang", ...input }).error, "Gagal.");

    expect(explain({ username: "ab" })).toBe("Username minimal 3 karakter.");
    expect(explain({ name: "B" })).toBe("Nama minimal 2 karakter.");
    expect(explain({ password: "pendek" })).toBe("Password minimal 12 karakter.");
  });
});
