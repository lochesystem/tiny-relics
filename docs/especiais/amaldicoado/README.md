# Amaldiçoado · A Fera do Avesso

Prévia individual sobre a 0.9.15, revisão d0023c7. A versão pública e o APK continuam os mesmos.

[Vídeo de combate](Fera-do-Avesso-Amaldicoado.mp4) · [Laboratório offline](Tiny-Relics-Fera-do-Avesso.html) · [Medições do cerco](Fera-Cerco.json)

Baixe o HTML e abra no navegador. Use **Jogar o cerco** para controlar o Amaldiçoado ou **Ver em ação** para repetir a rota gravada. Escolha Lua de sangue e vida baixa para ver a geleira. Em **Ver quadros**, troque roupa, direção, fundo e vida. A edição de treino inclui o especial em **Ver ataques**, posição 104 de 104. O laboratório usa uma partida descartável.

## O lenço

![Doze poses](Fera-1x.png)

[Ampliação 4×](Fera-4x.png) · [Trajes e direções](Fera-Trajes.png) · [Estudo e revisão](Fera-Polimento.png) · [Impacto na floresta](Fera-Combate.png)

O punho levanta a bainha. Os olhos nascem na dobra e a costura se abre em duas fileiras de dentes. No quadro 07, o maxilar desce, as pontas se abrem e o impulso parte dos pés do jogador. A cabeça conserva sua orientação durante o giro. No quadro 11 a dobra já acompanha a nova direção. A Lua de sangue troca o chifre único pela dupla de chifres e pela meia-lua de prata.

A revisão expôs o olho escondido, fechou a fresta das orelhas, alargou as bochechas, articulou o maxilar e deu mais alcance às bainhas. Cada camada tem 72 células de 128 × 112 px. O centro dos pés é (64, 88). O segundo perfil usa espelhamento. O corpo e o equipamento permanecem entre as camadas. Os quatro efeitos de áudio marcam 55, 240, 380 e 870 ms. A animação dura 1,28 s.

## Como funciona

- Nível 5, depois da carta. Segunda carga no nível 18 ou aos 4 minutos. Quando a primeira vem após esse marco, a referência de tempo passa a ser 30 s depois dela. Máximo de dois usos e 30 s de intervalo. Toque, F ou X padrão.
- Um comum vivo precisa estar a até 54 unidades. Sem ameaça no impacto e sem defesa usada, o golpe devolve a reserva. Até antes de 710 ms o lenço protege de contato e projéteis comuns.
- Aos 380 ms o rugido elimina comuns alcançáveis em um raio de 46. A onda de 360° percorre 192 unidades em 460 ms. Cada alvo recebe no máximo um empurrão de 200 ms. A origem permanece no ponto do impacto.
- Sem saque, XP, abates, maestria, gasto de vida ou cura pelo especial. O Pacto rubro continua valendo para armas elegíveis. Elites e perigos especiais ainda podem ferir o herói. Bloqueado contra chefes, ritual e Ceifador.

## Cerco reproduzível

Semente 712 com comandos de movimento idênticos em cada par. A amostragem usa o primeiro passo de simulação a 60 Hz em cada marco. As quatro leituras mostram os comuns a menos de 56 unidades no comando, aos 383 ms, 717 ms e 1,30 s. As armas, a coleta e os inimigos continuam ativos.

| Cenário | Comuns próximos | Vida inicial → final | Eliminados pelo lenço | Afastados | Tiros absorvidos | XP inicial → final |
| --- | --- | --- | ---: | ---: | ---: | --- |
| Floresta sem especial | 25 → 22 → 29 → 15 | 69 → 49 | 0 | 0 | 0 | 8 → 8 |
| Floresta com especial | 25 → 6 → 0 → 1 | 69 → 69 | 16 | 47 | 2 | 8 → 8 |
| Geleira sem especial | 28 → 29 → 30 → 24 | 24,70 → 5,55 | 0 | 0 | 0 | 8 → 10 |
| Geleira com especial | 28 → 9 → 0 → 0 | 24,70 → 15,36 | 20 | 44 | 1 | 8 → 8 |

Na geleira há dano durante a proteção. A cura após o impacto acompanha ataques normais. Com armas em recarga a 49%, 50% e 51%, a vida e os contadores ficam intactos. Há teste separado para cruzar a metade da vida por acerto simultâneo.

## Verificação

Node 24.24 em Linux, Chromium automatizado, entrada por toque emulada e controle simulado. Sem ensaio em aparelho físico. A captura de 20,23 s usa o motor em passos fixos, 960 × 540, 60 fps, reprise a meia velocidade e efeitos sonoros sincronizados pelos eventos. A rota é programada. O vídeo não mede a taxa de quadros do aparelho.

- 333 testes passaram, incluindo os passos de 20, 30, 60 e 120 Hz. Build concluído com aviso do Vite de pacote acima de 1800 kB.
- 768 verificações de bordas com dois trajes, quatro direções, dois estados de vida, dois níveis de zoom, efeitos ligados ou desligados e 12 poses. A galeria foi comparada com Espadinha de Carvalho e Dente de Rubi a 1× e ½×.
- Teste das duas camadas a cada passo, inversão nos quadros 06, 07 e 11, perda de foco simulada no 06, retorno e fim sem resíduos. Toque em 390 × 844, 844 × 390, 320 × 568 e 667 × 375, teclado, reconexão e remapeamento.
- Microteste com 100 comuns, sem obstáculos, apenas pedido e lógica do especial por 78 passos a 60 Hz. Primeiro pedido e passo em cerca de 0,2 ms para ambos. Primeira sequência em 2,6 ms para a Fera e 1,6 ms para o Domador. Após 10 aquecimentos, em 100 repetições a mediana acumulada foi de 0,2 e 0,4 ms, respectivamente. Sem renderização, física global ou áudio. O relógio do navegador limita a precisão.

## Reproduzir

A partir da raiz, com as dependências do projeto instaladas, use Node 24. Para as provas do navegador disponibilize Playwright no ambiente Node e defina CHROME com o caminho do Chromium. Os arquivos de saída ficam na pasta acima do repositório. O vídeo usa FFmpeg, Python e NumPy. A regeneração opcional dos quatro sons por tools/fera-sfx.py também usa SciPy.

```sh
node tools/fera-atlas.mjs
npm test
npm run build
node fera-lab/build.mjs
for prova in gallery mobile continuity pressure benchmark phaser boards
do
  node fera-lab/"$prova".cjs
done
node fera-lab/movie.cjs Amaldicoado
python fera-lab/mix.py
```
