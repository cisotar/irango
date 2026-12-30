import { afterEach, describe, expect, it, vi } from "vitest";
import { imagemOtimizavel } from "./imagemOtimizavel";

const BASE = "https://projeto.supabase.co";

describe("imagemOtimizavel", () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each([
    [`${BASE}/storage/v1/object/public/produtos/a/b.webp`, true],
    [`${BASE}/storage/v1/object/public/produtos/a/b.webp?v=1`, false],
    [`${BASE}/storage/v1/object/sign/produtos/a/b.webp`, false],
    [`${BASE}.golpe.com/storage/v1/object/public/a.webp`, false],
    ["https://cdn.example.com/foto.png", false],
  ])("%s → %s", (url, esperado) => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", BASE);
    expect(imagemOtimizavel(url)).toBe(esperado);
  });

  it("sem a variável de ambiente, não otimiza", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    expect(imagemOtimizavel(`${BASE}/storage/v1/object/public/a.webp`)).toBe(false);
  });
});
