import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactNode } from "react";

/**
 * Um request do painel (layout → gate de assinatura → página) valida a sessão e
 * lê a loja UMA vez. `cache` do React é passthrough fora de um render RSC, então
 * é substituído aqui por memo de um "request", zerado a cada teste.
 */
const zerar = vi.hoisted(() => [] as Array<() => void>);
vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  cache: <T,>(fn: (...a: unknown[]) => T) => {
    let memo: { v: T } | undefined;
    zerar.push(() => (memo = undefined));
    return (...a: unknown[]) => (memo ??= { v: fn(...a) }).v;
  },
}));

vi.mock("next/navigation", () => ({
  redirect: (destino: string) => {
    throw new Error(`NEXT_REDIRECT ${destino}`);
  },
}));

const getUser = vi.fn(async () => ({
  data: {
    user: {
      id: "00000000-0000-4000-8000-0000000003a1",
      email: "dono@teste.local",
      email_confirmed_at: "2026-01-02T00:00:00Z",
    },
  },
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getUser: () => getUser() } }),
}));
vi.mock("@/lib/supabase/service", () => ({ createServiceClient: () => ({}) }));

const buscarLojaDoDono = vi.fn();
vi.mock("@/lib/supabase/queries/lojas", () => ({
  buscarLojaDoDono: (c: unknown) => buscarLojaDoDono(c),
  garantirLojaDoDono: vi.fn(),
}));
vi.mock("@/lib/supabase/queries/papeis", () => ({
  buscarPapeisDoUsuario: async () => ["lojista"],
}));
vi.mock("@/lib/supabase/queries/pedidos", () => ({
  listarPedidosDoDono: async () => [],
}));
vi.mock("@/components/painel/NavPainel", () => ({
  SidebarPainel: () => null,
  TopbarPainel: () => null,
}));
vi.mock("@/components/painel/ChromeAssistente", () => ({
  ChromeAssistente: () => null,
}));
vi.mock("@/components/painel/AvisoEnderecoLoja", () => ({
  AvisoEnderecoLoja: () => null,
}));
vi.mock("@/components/painel/DashboardLoja", () => ({
  DashboardLoja: () => null,
}));
vi.mock("@/lib/actions/loja", () => ({ localizarEnderecoDeNovo: vi.fn() }));

const LOJA = {
  nome: "Loja Teste",
  logo_url: null,
  slug: "loja-teste",
  horarios: {},
  timezone: "America/Sao_Paulo",
  assinatura_status: "ativa",
  assinatura_fim_periodo: null,
  primeira_publicacao_em: "2026-01-01T00:00:00Z",
};

async function renderizarDashboard() {
  const Painel = (await import("./layout")).default;
  const Gate = (await import("./(bloqueavel)/layout")).default;
  const Pagina = (await import("./(bloqueavel)/page")).default;
  const children = null as unknown as ReactNode;
  await Painel({ children });
  await Gate({ children });
  await Pagina();
}

beforeEach(() => {
  vi.clearAllMocks();
  zerar.forEach((z) => z());
  buscarLojaDoDono.mockResolvedValue(LOJA);
});

describe("painel — sessão e loja por request", () => {
  it("layout + gate + página validam a sessão e leem a loja uma vez", async () => {
    await renderizarDashboard();

    expect(getUser).toHaveBeenCalledTimes(1);
    expect(buscarLojaDoDono).toHaveBeenCalledTimes(1);
  });

  it("o request seguinte lê de novo (nada fica memorizado entre requests)", async () => {
    await renderizarDashboard();
    zerar.forEach((z) => z());
    await renderizarDashboard();

    expect(getUser).toHaveBeenCalledTimes(2);
    expect(buscarLojaDoDono).toHaveBeenCalledTimes(2);
  });
});
