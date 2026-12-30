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
