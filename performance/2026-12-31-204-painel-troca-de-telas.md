# 2026-12-31 — painel: troca de telas (204)

Build de produção local, banco no cloud, Chromium desktop sem limitação de rede,
loja de teste com poucos dados. Tempo do clique no menu até o título da tela
(mediana de 4 voltas).

| Tela | Antes do #204 (ac2fa58) | Com o #204 | #204 sem `loading.tsx` |
|---|---|---|---|
| Pedidos | 267 ms | 385 ms | 224 ms |
| Produtos | 430 ms | 366 ms | 273 ms |
| Cupons | 224 ms | 365 ms | 172 ms |

- A leitura única de sessão e loja reduz o tempo (coluna 3).
- O `loading.tsx` dá resposta imediata ao clique, mas o React segura o conteúdo
  por até 300 ms depois de mostrar um fallback (`FALLBACK_THROTTLE_MS`): em tela
  rápida, o conteúdo chega **mais tarde**. Em rede lenta o piso pesa menos (não medido).
- Alternativa a avaliar: indicador no item do menu com `useLinkStatus`, sem fallback.

**Decisão (2026-12-31):** `loading.tsx` removido. Celular com internet lenta não é
o público-alvo, então o piso de 300 ms não se paga.

## Produção (mediana de 4 voltas, desktop, sem limite de rede)

| Tela | #204 com esqueleto | #206 sem esqueleto (1c6fec3) |
|---|---|---|
| Pedidos | 418 ms | 336 ms |
| Produtos | 413 ms | 364 ms |
| Cupons | 363 ms | 201 ms |
