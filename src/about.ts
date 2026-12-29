import policy from "./privacidade.html?raw";
import "./about.css";

const article = policy.split("<article>")[1].split("</article>")[0];
const webNotice =
  "<p><strong>Versão web</strong> · O navegador salva o progresso e as preferências neste dispositivo. Para apagar, limpe os dados deste site. A hospedagem pode registrar as requisições de acesso. A política a seguir descreve a edição Android offline.</p>";
const texts = [
  (import.meta.env.MODE === "android" ? "" : webNotice) +
    "<h2>Política de Privacidade de Tiny Relics</h2>" +
    article,
  `<p><strong>Tiny Relics · Twin Tails</strong></p><h2>Como pedir ajuda</h2>
 <p>Escreva para <strong>lochesystem@gmail.com</strong>. Informe a versão do jogo, o modelo do aparelho, o bioma e o que aconteceu antes da falha. Se enviar uma imagem, esconda dados pessoais.</p>
 <h2>Progresso</h2><p>As partidas e os recordes são locais. Trocar de aparelho ou limpar os dados pode apagar seu progresso. A edição de teste e a edição de loja têm saves separados.</p>
 <h2>Créditos e licenças</h2><p>Desenvolvimento e direção criativa · Twin Tails. Motor · Phaser (MIT). Fontes · Pixelify Sans e Silkscreen (SIL Open Font License 1.1). Os textos completos estão na aba Licenças.</p>`,
  "",
];
export const topics = ["Privacidade", "Suporte", "Licenças"];
export function aboutText(index: number) {
  return texts[index];
}
export async function licenses(target: HTMLElement) {
  const files = ["Phaser", "Pixelify", "Silkscreen"];
  target.textContent = "Abrindo licenças…";
  try {
    const licenses = await Promise.all(
      files.map(async (name) => {
        const response = await fetch("./licenses/" + name + ".txt");
        if (!response.ok) throw Error();
        return name + "\n\n" + (await response.text());
      }),
    );
    target.textContent = licenses.join("\n\n");
  } catch {
    target.textContent =
      "Não foi possível abrir os textos. Tente novamente ou escreva para lochesystem@gmail.com.";
  }
}
