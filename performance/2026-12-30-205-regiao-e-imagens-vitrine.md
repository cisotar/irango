# 2026-12-30 — região gru1 e fotos otimizadas na vitrine (205)

Loja: `paodociso`. Chromium (Pixel 7), 1,6 Mbps, 150 ms de RTT, CPU 4x.

| | Antes (produção) | Depois (build local) |
|---|---|---|
| Peso das imagens | 1.020 KB | 346 KB |
| LCP | 6,0–7,0 s | 1,4 s (cache de imagem quente) / 2,5 s (frio) |
| Carga completa | 8,2–8,9 s | 4,5 s / 5,0 s |

**As colunas não são diretamente comparáveis:** o build local não tem CDN nem a
latência até a Vercel. Na simulação em produção, trocando só as fotos, o LCP foi
de 3,9–4,2 s. Medir de novo em produção depois do merge (LCP e tempo até os
produtos, que dependem da região).

## Atenção
- Hobby: 5 mil transformações/mês; acima disso, foto nova devolve 402. Há 97
  fotos; com cache de 31 dias o consumo estimado fica em poucas centenas.
  Conferir em Vercel → Usage quando o número de lojas crescer.
- `unoptimized` anterior: sem motivo registrado no código nem na issue.
- Pendentes: SDK do Supabase na vitrine, consultas repetidas no painel, limite
  no histórico de pedidos.

## Produção, após o merge (#203, dd78adf)

| | Antes | Depois |
|---|---|---|
| Imagens | 1.020 KB | 335 KB |
| LCP (4G lento) | 6,0–7,0 s | 2,4–2,6 s (uma rodada em 3,1 s) |
| Carga completa (4G lento) | 8,2–8,9 s | 4,5–4,8 s |
| Esqueleto (sem limite) | 0,36–0,79 s | 0,12–0,15 s (1ª: 0,25 s) |
| Produtos no HTML (sem limite) | 1,2–1,6 s | 0,19–0,25 s (1ª: 0,70 s) |
