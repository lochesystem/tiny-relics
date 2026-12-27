# Feiticeira · Eclipse Arcano

Prévia para aprovação sobre Tiny Relics 0.9.9, commit `0423687`. A versão publicada, o APK, a progressão e os requisitos para desbloquear personagens continuam inalterados.

![Feiticeira e Oráculo Lunar no quadro de máxima abertura](Eclipse-Trajes.png)

## Como jogar

Abra o arquivo independente `Tiny-Relics-Eclipse-Arcano.html` no navegador. **Jogar o cerco** começa no nível 5. Ande enquanto toca no olho ou use F ou X padrão. **Ver em ação** reproduz o encontro das Ruínas e permite alternar entre 1× e ½×. O botão com o nome do traje troca a paleta. Em **Ver quadros**, selecione uma pose, compare os fundos, desative as faíscas ou rode a sequência. O laboratório não grava no perfil do jogador.

## Ritmo e regras

| Momento | Ação |
| --- | --- |
| 0–160 ms | O amuleto acende, a Feiticeira sobe e o livro surge fechado. |
| 160–360 ms | A encadernação abre, o pergaminho vira e as mãos se erguem. |
| 360–530 ms | Os fragmentos formam a lua. O olho abre aos 440 ms. |
| 530 ms | O olho se contrai e elimina comuns em raio 85 na posição atual da Feiticeira. |
| 530–990 ms | A onda compartilhada se expande até 192 a partir do mesmo ponto. |
| 580–880 ms | O olho se rompe, as páginas voltam ao livro e a Feiticeira pousa. |
| Até 1.190 ms | Cada comum atingido pela onda viaja por até 200 ms, respeitando paredes. A ação lógica termina aos 1.200 ms. |

As eliminações não dão experiência, moedas, saque nem progresso de abates. O especial protege contra contato e disparos comuns durante os 880 ms visuais. Elites, disparos especiais e danos de área continuam perigosos. Não há ativação em chefes. O jogador pode se mover durante todo o efeito. O Selo Arcano conserva a regra de permanência na runa.

A primeira carga chega no nível 5 e a segunda no nível 18 ou no marco temporal compartilhado de 4 min. Se a primeira chegar depois desse marco, aplica-se o intervalo da classe Rescue. O uso tem 30 s de recarga. Se todos os alvos escaparem antes do impacto e a proteção não tiver sido utilizada, a carga é devolvida.

![Cerco, abertura, expansão e saída nas Ruínas](Eclipse-Cerco.png)

No encontro reproduzível dos vídeos, houve 37 eliminações e 26 contatos com a onda. A elite sobreviveu. As posições e os tempos iniciais dos arqueiros foram escolhidos para permitir a leitura do olho. O jogo usa as regras normais de projéteis, deslocamento e colisão. O contador de afastados inclui lançamentos que encontram obstáculos.

## Arte

[Prancha da Feiticeira](Eclipse-Feiticeira.png) · [Prancha do Oráculo Lunar](Eclipse-Oraculo-Lunar.png)

A base visual usa quatro desenhos originais reduzidos à grade nativa em `tools/eclipse/`. A animação combina fragmentos, pálpebras desenhadas por pose, virada das folhas, inclinação das mãos, fechos, adereços, tecido e partículas. Seis camadas em PNG indexado compartilham pivôs com o corpo do jogo. O gerador preserva uma borda vazia em cada célula, verifica cada PNG ao decodificá-lo e registra as dimensões em `src/eclipseFrames.ts`. A comparação das pranchas antes e depois da compactação deu imagens idênticas para os dois trajes. Os seis atlas e o ícone somam 83.998 bytes.

Na revisão, afastamos a lua do chapéu, redesenhamos a íris e os punhos, ligamos as mangas ao corpo e ajustamos a ruptura. O céu violeta melhora o contraste em hordas. Armas aliadas ficam atrás e tiros hostis à frente. O aviso de horda sai do centro na horizontal durante a conjuração. O enquadramento da galeria de treino foi ampliado para acomodar a coroa.

## Validação

- 292 testes passaram, incluindo os especiais anteriores. O build de produção terminou com o aviso do Vite sobre o tamanho do pacote principal.
- Simulação a 30, 60 e 120 Hz para posição, começo do impacto, fronteira, imunidades, som, pausa e deslocamento. Cobertura de troca de arena, Selo Arcano, obstáculos, cancelamento, gastos e bloqueio por chefe.
- Chromium com toque em 390×844, 844×390, 320×568 e 667×375. Dois dedos, troca de lado, pausa, teclado, controle padrão simulado, reconexão, remapeamento e inicialização offline. O teste integrado percorre a galeria, ativa o especial por toque e depois por teclado nas Dunas.
- A inspeção da galeria cobriu 384 combinações de quadro, traje, direção, zoom e partículas. Foram verificadas as 12 poses em 1× e ½×.
- Em uma medição de desenho com 150 inimigos fixos, a mediana no Chromium sem GPU foi de 1,21 ms por quadro sem conjuração e 1,35 ms com ela. Essa amostra não mede o desempenho de um aparelho físico. Não houve teste em Android ou GameSir físicos.

## Reproduzir

Use Node 24. Os sprites e efeitos sonoros já estão no repositório. A regeneração da arte usa `node tools/eclipse-atlas.mjs` e a do áudio usa `python tools/eclipse-sfx.py` com NumPy, SciPy e FFmpeg.

```sh
npm ci
npm test
npm run build
node eclipse-lab/build.mjs
```

Para as verificações visuais, disponibilize Playwright e defina CHROME com o caminho do Chromium. A gravação usa FFmpeg e a mixagem usa NumPy. Os vídeos são gravados na pasta acima da raiz do projeto.

```sh
node eclipse-lab/gallery.cjs
node eclipse-lab/mobile.cjs
node eclipse-lab/phaser.cjs
node eclipse-lab/performance.cjs
node eclipse-lab/movie.cjs Paisagem Retrato Lento
python eclipse-lab/mix.py
node eclipse-lab/proof.cjs
```
