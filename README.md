# Tiny Relics

**Ruínas da Brasa e Floresta da Lua • Twin Tails • 0.2.0**

[Abrir o jogo](https://lochesystem.github.io/tiny-relics/) · [Ver os 32 quadros do aventureiro](https://lochesystem.github.io/tiny-relics/sprites.html)

Sobreviva às hordas, recolha cristais e vença o Guardião da Brasa aos 09:00 para liberar a Floresta da Lua no menu Bioma. Vitórias anteriores também contam. Entrar na floresta começa outra partida no nível 1 com a mesma arma. Moedas, relíquias e desbloqueios ficam salvos neste navegador.

| Arma | Como obter |
|---|---|
| Espadinha de Carvalho | Inicial |
| Cajado de Estrelas | Derrote 100 criaturas ao longo das partidas |
| Arco do Bosque | Sobreviva por três minutos |
| Grimório Lunar | Chegue ao nível dez |
| Martelo de Mel | Derrote uma elite |
| Lanterna das Almas | Vença o Guardião |

Arraste para andar, use WASD ou as setas, ou conecte um controle reconhecido pelo navegador. Os ataques são automáticos. No controle, use A para confirmar, B para voltar, Start para pausar e LB/RB para navegar no arsenal. Para diagnosticar um GameSir, aperte um botão com o jogo visível e abra Configurações → Testar e mapear controle. O mapeamento depende do modelo e do modo de conexão.

## Desenvolvimento

Use Node 24. Rode `npm ci` e depois `npm run dev`. As rotinas `npm test` e `npm run build` verificam os sprites, exercitam a simulação e geram o site em dist. Para gerar um pacote HTML local depois da build, rode `node tools/standalone.mjs`. Para simular partidas com um jogador automático em campo aberto, use `node tests/simulate.mjs`.

O código usa TypeScript e Phaser 3 com renderização Canvas 2D. A simulação roda em passos fixos de 1/60 de segundo. O mundo tem 1080 × 1440 pixels nativos e o tamanho da câmera se ajusta à tela. O atlas do herói usa 24 × 32 pixels nativos por quadro, com exportação em escala 8×. O script `node tools/sprites.mjs` recria os atlas. O armazenamento local usa a chave twin.tiny.v1. As versões local e publicada têm origens diferentes e mantêm saves independentes.

O workflow publica a pasta dist no GitHub Pages a cada push em main. O service worker mantém o jogo disponível offline após o primeiro carregamento completo. A opção de tela cheia e o bloqueio de orientação dependem do navegador.

Vinheta Twin Tails de cinco segundos do Breakpoint Pool. Use toque no botão Pular, A, Start ou Esc para ir direto à tela inicial. A versão web inclui uma entrada alternativa em [jogar.html](https://lochesystem.github.io/tiny-relics/jogar.html) para sair de caches antigos.

Arte de abertura e áudio produzidos para o projeto com ferramentas de geração da OpenAI. Fontes Pixelify Sans e Silkscreen sob a SIL Open Font License via Fontsource. Phaser sob licença MIT. Veja os textos de licença em public/licenses.

## Versão 0.1.2

A arte inicial preserva sua proporção original. A fogueira, as mechas de cabelo e o slime são redesenhados a 12 quadros por segundo e respeitam a preferência de movimento reduzido do aparelho.

A primeira horda chega aos 30 segundos, o primeiro cavaleiro de elite aos 65 segundos e o Guardião aos 9 minutos. A contagem regressiva aparece no último minuto. O relógio para durante escolhas e pausas.

Para comparar a progressão sem depender da velocidade do navegador, rode `node tests/balance.mjs 42` com uma semente de sua escolha. O simulador usa um jogador automático sem relíquias permanentes e sem obstáculos. Cada linha contém arma, resultado, tempo em segundos, nível final, abates, elites, vida restante, vida do Guardião e níveis a cada minuto.

## Versão 0.1.3

Monstros comuns e elites mantêm o aumento de vida pelo tempo decorrido. Sobre a vida da versão 0.1.2, aplica-se um multiplicador que começa em 2× e ganha 0,05 por nível do aventureiro até 3× no nível 21. O cálculo ocorre uma vez por criatura quando ela aparece. O Guardião continua com 2.150 PV.

| Arma | Alcance base | Intervalo entre ataques | Velocidade do projétil |
|---|---:|---:|---:|
| Cajado de Estrelas | 100 px | 0,60 s | 146 px/s |
| Arco do Bosque | 112 px | 0,48 s | 190 px/s |
| Lanterna das Almas | 94 px | 1,30 s | 140 px/s |

Os disparos respeitam a câmera mesmo com melhorias de alcance. O trajeto de ida é limitado pelo alcance da arma. As almas podem ultrapassar esse limite na volta, sem causar dano.

## Versão 0.1.4

A trilha do menu começa na tela inicial e continua ao entrar ou voltar do menu. Se o navegador aguardar uma interação, o botão Ativar som libera o áudio sem avançar. A configuração de volume da música é preservada.

## Versão 0.1.5

A vida de monstros comuns e elites aumenta 15% sobre o cálculo anterior, com arredondamento para pontos inteiros. O Guardião mantém 2.150 PV. O Arco do Bosque causa 13 de dano base a cada 0,80 s e o Cajado de Estrelas causa 14 a cada 0,96 s. Alcance, velocidade dos projéteis e bônus das relíquias permanecem iguais.

## Versão 0.2.0

A Floresta da Lua tem oito novos inimigos e um chefe aos 09:00. O Cervo do Eclipse marca linhas de raízes, dispara em leque, chama mariposas e investe. Quando a vida dele chega à metade, as raízes formam uma cruz.

Depois da vitória, é possível continuar no mesmo bioma com as melhorias atuais. O aviso aparece aos 14:45. Aos 15:00, mesmo com o chefe vivo, o Ceifador atravessa obstáculos e mata ao tocar, independentemente da defesa. A vitória já registrada permanece.
