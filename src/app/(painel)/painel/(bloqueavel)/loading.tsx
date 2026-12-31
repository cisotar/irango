/**
 * Fallback das telas do painel: aparece no conteúdo (a Sidebar/Topbar ficam) no
 * instante do clique, enquanto o servidor monta a página.
 */
export default function CarregandoPainel() {
  return (
    <div
      className="mx-auto w-full max-w-5xl animate-pulse"
      role="status"
      aria-label="Carregando"
    >
      <div className="mb-6 h-7 w-40 rounded bg-muted-foreground/20" />
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-20 rounded-xl bg-muted-foreground/10" />
        ))}
      </div>
    </div>
  );
}
