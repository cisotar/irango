# [371] Dashboard e Pedidos leem o histórico inteiro de pedidos

**crítica:** NÃO — leitura sob RLS; não grava valor nem muda autorização. Reavaliar ao
planejar se as métricas passarem a ser calculadas no banco.
**Mundo:** painel do lojista (e hub admin, que tem a query equivalente).
**Origem:** investigação de desempenho de 2026-12-28.
**Quando:** adiada em 2026-12-31 (ainda sem clientes reais). Retomar quando alguma loja
passar de ~500 pedidos.

## Problema

`listarPedidosDoDono` (`src/lib/supabase/queries/pedidos.ts`) traz todos os pedidos, com
itens e opcionais, sem limite. O dashboard usa só as métricas do dia e os 20 mais recentes;
a tela de Pedidos filtra no cliente. `listarPedidosDaLoja` (admin) faz o mesmo.

Além do tempo, o PostgREST corta a resposta no teto de linhas (`max_rows = 1000` em
`supabase/config.toml`; conferir o valor no cloud): os pedidos mais antigos sumiriam da
lista sem aviso.

## Cuidado

Métricas do dia e filtros por status precisam continuar certos depois do limite.
