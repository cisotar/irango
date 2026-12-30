"use client";

import Image from "next/image";

import {
  rotuloAcessivelNaoCompravel,
  rotuloNaoCompravel,
} from "@/components/vitrine/rotuloEsgotado";
import { PrecoProduto } from "@/components/vitrine/PrecoProduto";
import { SeloDesconto } from "@/components/vitrine/SeloDesconto";
import { TextoRealcado } from "@/components/vitrine/TextoRealcado";
import type { ProdutoVitrine } from "@/lib/utils/catalogoVitrine";
import { imagemOtimizavel } from "@/lib/utils/imagemOtimizavel";
import { fotoSegura } from "@/lib/utils/fotoSegura";
import { rotuloPrecoAcessivel } from "@/lib/utils/rotuloPrecoAcessivel";

type CardProdutoProps = {
  /**
   * Contrato de catálogo (224/225): UM objeto obrigatório, produzido no
   * servidor. Sem campo avulso com default — campo faltando é erro de
   * compilação, não "disponível" silencioso (D13).
   *
   * A `descricao` segue no contrato, mas o design-claude não a exibe no card —
   * por isso o realce da busca (200) cobre só o `nome`.
   */
  produto: ProdutoVitrine;
  /**
   * [263/RN-16] O id de DOM do card, ESCOPADO PELA SEÇÃO — produzido só por
   * `idNaSecao(ancoraSecao(secao, indice), produto.id)`.
   *
   * Obrigatório, e é aí que está a trava: com D16-a o mesmo produto aparece na
   * seção de destaque do cardápio E na categoria dele, então um `produto.id`
   * cru aqui produziria id repetido na página. Sem jsdom, id duplicado no DOM
   * não é detectável por teste de render — com o prop obrigatório, passar o id
   * cru não compila, e o erro cai no `tsc`, primeiro passo do CI.
   */
  idNaSecao: string;
  /** Termo de busca ativo (200). Ausente/vazio → nome renderiza como antes. */
  termo?: string;
  /**
   * [262] A frase de "quando volta", pronta do servidor
   * (`rotulosVigencia[produto.id]`). Só é lida quando
   * `motivoNaoCompravel === "fora_da_janela"`; ausente ⇒ o fallback visível
   * "Indisponível no momento" (design §4.1), nunca selo em branco.
   */
  rotuloIndisponivel?: string;
  /**
   * Abre o modal de detalhe do produto. Dispara MESMO com o produto não
   * comprável (262/design §4.2): "Só aos sábados e domingos, das 11:00 às
   * 15:00" não cabe na pílula em 360px, e o modal é o único lugar onde a frase
   * inteira cabe. Adicionar continua impossível — o modal não comprável não tem
   * CTA de adicionar, e a autoridade é a Server Action (RN-08).
   */
  onAdicionar: () => void;
  /** Foto acima da dobra: carrega sem `lazy` e com prioridade alta (LCP). */
  prioridade?: boolean;
};

/**
 * Card de produto da vitrine — espelha design-claude/vitrine/card-produto.html:
 * foto 4:3, nome em 2 linhas, preço em preto fixo e botão "+"
 * quadrado (44×44) na cor primária da loja com texto branco fixo (contraste
 * seguro, design-system §4). Não comprável → a MESMA pílula no rodapé da imagem
 * + overlay cinza + botão desabilitado; o TEXTO da pílula vem do motivo
 * ("Esgotado" ou a frase de "quando volta" do servidor, 262). Apresentação
 * pura — o pai decide `onAdicionar`, e o card sempre o chama.
 *
 * O preço exibido é o EFETIVO (o que o cliente paga agora), impresso por
 * `PrecoProduto` — o card NÃO formata preço por conta própria (M1). Em promoção
 * o par riscado/efetivo empilha e o selo entra no canto superior esquerdo da
 * foto (233, design §3.2): nunca colide com a pílula de indisponibilidade, que
 * mora no rodapé-centro — os dois podem coexistir.
 *
 * Nada de monetário é decidido aqui: `temDesconto` e `seloDesconto` chegam
 * prontos do servidor (regra 6 do contrato de catálogo).
 */
export function CardProduto({
  prioridade = false,
  produto,
  idNaSecao,
  termo,
  rotuloIndisponivel,
  onAdicionar,
}: CardProdutoProps) {
  const { nome, foto_url, compravel, motivoNaoCompravel, seloDesconto } = produto;
  const foto = fotoSegura(foto_url);
  // O texto sai do módulo único (`rotuloEsgotado.ts`): o card não sabe compor
  // frase de vigência e nunca avalia janela a partir de dado cru.
  const rotulo = rotuloNaoCompravel(motivoNaoCompravel, rotuloIndisponivel);

  return (
    <article
      // [263/RN-16] Único id de DOM do card, sempre escopado pela seção. É
      // emitido (e não só recebido) de propósito: é o que torna a unicidade
      // observável no HTML que os testes deste repo conseguem ler.
      id={idNaSecao}
      // O card SEMPRE abre o modal, comprável ou não (262): um card marcado que
      // não abre é beco sem saída — a mesma classe de erro que o D13 fechou.
      onClick={onAdicionar}
      className={`relative flex cursor-pointer flex-col overflow-hidden rounded-xl border border-[#eeeeee] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.1)] ${
        compravel ? "" : "[&_.card-body]:opacity-60"
      }`}
    >
      <div className="relative aspect-[4/3] w-full">
        {foto ? (
          <Image
            src={foto}
            alt={nome}
            width={400}
            height={300}
            // Largura do card em cada degrau da grade de `SecaoCatalogo`.
            sizes="(min-width: 1280px) 200px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            loading={prioridade ? "eager" : "lazy"}
            fetchPriority={prioridade ? "high" : undefined}
            unoptimized={!imagemOtimizavel(foto)}
            className="size-full object-cover"
          />
        ) : (
          <div
            aria-hidden
            className="size-full bg-[linear-gradient(135deg,#e8dcc4,#d8c4a0)]"
          />
        )}
        {!compravel ? (
          <>
            <span
              aria-hidden
              className="absolute inset-0 bg-black/35 [backdrop-filter:grayscale(1)]"
            />
            {/* MESMA pílula de 225 — só o texto muda (D4). `max-w` segura a
                frase dentro dos ~151px do card em 360px. [323/mockup §6.1] Na
                frequência a frase É a resposta ("Só seg a sex", "Das 18:00 às
                23:00"), então em `fora_da_janela` ela quebra em até 2 linhas
                (`text-xs`, 18,9:1) em vez de ser cortada — `w-max` porque, com
                `left-1/2`, a largura disponível do `absolute` seria só metade do
                card e a frase quebraria cedo. "Esgotado" continua
                numa linha só. A frase inteira segue no `aria-label` do "+" e
                no modal, que este card abre. */}
            <span
              className={`absolute bottom-[10px] left-1/2 z-[2] max-w-[calc(100%-16px)] -translate-x-1/2 rounded-full bg-[#111111] px-[18px] py-2 font-extrabold uppercase tracking-wide text-white shadow-[0_2px_10px_rgba(0,0,0,0.35)] ${
                motivoNaoCompravel === "fora_da_janela"
                  ? "line-clamp-2 w-max whitespace-normal text-center text-xs leading-tight"
                  : "truncate whitespace-nowrap text-sm"
              }`}
            >
              {rotulo}
            </span>
          </>
        ) : null}
        {/* Canto SUPERIOR ESQUERDO: o wrapper dá a posição, o selo dá a forma
            (o componente não expõe `className` — posição é do consumidor). O
            wrapper só existe COM promoção: sem desconto a árvore do card é
            exatamente a de hoje, nem um nó a mais. */}
        {seloDesconto ? (
          <div className="absolute left-2 top-2 z-[2]">
            <SeloDesconto rotulo={seloDesconto} ancoragem="foto" />
          </div>
        ) : null}
      </div>

      <div className="card-body flex flex-1 flex-col gap-2 p-3 lg:gap-1.5 lg:p-2.5">
        {/* `alt` da imagem e `aria-label` do botão continuam a string CRUA:
            atributo não aceita nó React, e é o nome inteiro que o leitor de
            tela deve ouvir. O realce é estritamente visual. */}
        <h3 className="line-clamp-2 text-sm font-bold leading-tight text-[#111111] lg:text-xs">
          <TextoRealcado texto={nome} termo={termo} />
        </h3>

        {/* `items-end`: com desconto o bloco de preço ganha DUAS linhas e o "+"
            fica alinhado ao final da coluna. Sem desconto a árvore é a de
            hoje — a altura do card não muda. */}
        <div className="mt-auto flex items-end justify-between gap-2">
          <PrecoProduto produto={produto} tamanho="card" />
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onAdicionar(); }}
            disabled={!compravel}
            aria-label={
              compravel
                ? `Adicionar ${nome} ao carrinho, ${rotuloPrecoAcessivel(produto)}`
                : rotuloAcessivelNaoCompravel(nome, motivoNaoCompravel, rotuloIndisponivel)
            }
            // `pointer-events-none` é a peça que resolve o conflito do design
            // §4.2: navegador nenhum propaga `click` de elemento `disabled`,
            // então sem ela o dedo que cai sobre o "+" morre ali e a tela
            // parece travada. Com ela o toque ATRAVESSA até o card, que abre o
            // modal. O botão continua no DOM e continua `disabled`.
            className={`${compravel ? "" : "pointer-events-none "}flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--cor-primaria)] text-base font-black leading-none text-white focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-[#9a9a9a] lg:h-7 lg:w-7 lg:text-sm`}
          >
            +
          </button>
        </div>
      </div>
    </article>
  );
}
