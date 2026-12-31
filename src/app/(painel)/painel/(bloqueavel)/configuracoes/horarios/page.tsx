import type { ReactElement } from "react";
import { redirect } from "next/navigation";

import type { Horarios } from "@/lib/utils/lojaAberta";
import { salvarHorarios } from "@/lib/actions/loja";
import { HorariosClient } from "./HorariosClient";
import { lojaDoRequest } from "@/lib/auth/sessaoPainel";

/**
 * Página de horários (issue 041). Server Component.
 *
 * Carrega a loja do dono via client AUTENTICADO (RLS). Salva via Server Action
 * `salvarHorarios` (030), que valida `abre < fecha` no servidor (RN-09).
 * `horarios`/`timezone` da loja alimentam o preview de "Aberta agora".
 */
export default async function HorariosPage(): Promise<ReactElement> {
  const loja = await lojaDoRequest();
  if (loja == null) {
    redirect("/painel");
  }

  return (
    <HorariosClient
      inicial={loja.horarios as unknown as Horarios}
      timezone={loja.timezone}
      onSalvar={salvarHorarios}
    />
  );
}
