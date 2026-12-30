/**
 * Só o Storage público do projeto passa pelo otimizador do Next: é o que
 * `images.remotePatterns` (next.config.ts) libera, e `next/image` LANÇA para host
 * fora da lista. Qualquer outra URL segue direto (`unoptimized`), sem derrubar a
 * página. Query string fica de fora pelo `search: ""` do mesmo pattern.
 */
export function imagemOtimizavel(url: string): boolean {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return false;
  return url.startsWith(`${base}/storage/v1/object/public/`) && !url.includes("?");
}
