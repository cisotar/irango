import { cache } from "react";

import { createClient } from "@/lib/supabase/server";
import { buscarLojaDoDono } from "@/lib/supabase/queries/lojas";

/**
 * Usuário e loja do lojista, lidos UMA vez por request: layout, gate de
 * assinatura e página compartilham o mesmo resultado (ou o mesmo erro, e cada
 * um mantém o seu fail-closed). `cache` do React vale só para o render do
 * request — nada passa de um request, ou de um usuário, para outro.
 */
export const usuarioDoRequest = cache(async () => {
  const supabase = await createClient();
  return (await supabase.auth.getUser()).data.user;
});

export const lojaDoRequest = cache(async () =>
  buscarLojaDoDono(await createClient()),
);
