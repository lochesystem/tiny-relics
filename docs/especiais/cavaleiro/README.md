# Cavaleiro · Portão da Aurora

> Registro da primeira prévia. A [regra atual de impacto e afastamento](../force-push/README.md) substitui o deslocamento lateral abaixo. A arte do escudo foi preservada.

Prévia do segundo especial de Tiny Relics para aprovação, criada sobre a 0.9.8 (`7ca93f9`). Esta branch contém a integração e o laboratório. Nenhuma alteração de versão, publicação de site ou pacote Android acompanha a prévia.

O Cavaleiro solta o ferrolho, crava o escudo no chão e lança uma frente articulada. Os inimigos comuns continuam vivos nas margens. Mantenha a direção para aproveitar a abertura ou mude de rumo assim que vir uma saída mais segura.

![Os 12 quadros, com início e duração de cada pose](Aurora-Quadros.png)

## Como experimentar

Abra a prévia HTML em um navegador atual. Ela usa um perfil temporário e funciona offline. Se preferir gerar a página, veja os comandos no fim deste documento.

- **Jogar o cerco** começa nas Ruínas com espada, nível 5, 78 de vida e uma carga. Arraste para andar ou use WASD, setas ou analógico. Toque no escudo com o segundo dedo, pressione F ou use X no controle padrão Xbox. O último rumo vale quando o personagem está parado.
- **Testar parede** começa voltado para uma coluna. Use o especial sem andar. A tentativa deve preservar a carga. Vire à direita e acione novamente quando o arqueiro disparar. A frente deve absorver a flecha.
- **Ver em ação** reproduz a mesma emboscada com comando e rota programados. O botão de velocidade alterna entre 1× e ½×.
- **Testar chefe** permite tentar o comando contra o Guardião. Confira o cadeado e a carga preservada.
- **Ver quadros** permite examinar cada desenho, alternar oito direções, trocar o traje, mudar o fundo, desligar faíscas e rever a animação a meia velocidade.
- O botão com o nome do traje alterna entre Cavaleiro e Sentinela Solar. A pausa permite reiniciar o encontro ou partir do nível 1.
- Na edição de treino do jogo completo, a entrada 100 de **Ver ataques** demonstra o portão. A entrada 99 continua reservada ao Aventureiro.

## Arte e continuidade

A célula original do Cavaleiro mede 24 × 32 px. A origem do corpo está em (12, 30). A mão do escudo fica à esquerda do visor de frente, muda de lado nas costas e acompanha a orientação no perfil. A folha de esforço alterna a luva recolhida, o punho travado e o braço estendido. As botas usam a fase real da passada. A arma permanece no outro braço.

A paleta vem de `src/heroArt.ts`. Contorno ameixa #1A1129, aço #393963 / #566596 / #8AA8D4, ouro #F7AD48 / #FFE987, tecido #AA2444 / #EE4450 e visor #47FFF1. A Sentinela Solar usa a crista dourada do elmo, pendões marinhos, incrustações verde-água e reflexos de cobre. De costas aparecem alças internas. O perfil tem uma matriz própria para que as duas torres continuem separadas.

![Comparação dos dois trajes na mesma escala](Aurora-Trajes.png)

- [Folha composta em 1×](Aurora-1x.png) e [ampliação em 4×](Aurora-4x.png) sem suavização
- [Perfil da Sentinela Solar](Sentinela-Perfil.png)
- [Contraste em cenário claro e escuro](Aurora-Silhueta.png) e [comparação com o corte de carvalho e as Presas das Dunas](Aurora-Escala.png)
- [Coordenadas, pivôs e tempos](Tempos.json)

A primeira projeção de perfil escondia a folha distante. A versão revista mostra a segunda torre atrás da lâmina. Durante a varredura, o corte da espada perde opacidade por uma fração de segundo. Projéteis hostis continuam visíveis. As sapatas deixam três marcas curtas que somem atrás da passagem. Desativar partículas remove as marcas e faíscas.

![Perfil inicial e corrigido, com o mesmo instante do corte](Aurora-Polimento.png)

## Storyboard e sincronização

| Pose | Início | Duração | Ação |
|---|---:|---:|---|
| 01 | 0 ms | 50 ms | Ombro baixo, luva sob o escudo |
| 02 | 50 ms | 50 ms | Trava de couro solta, linguetas saem e o ferrolho estala |
| 03 | 100 ms | 50 ms | Folhas desdobram e as sapatas descem |
| 04 | 150 ms | 60 ms | O aço crava no chão e a varredura começa |
| 05 | 210 ms | 80 ms | As abas abrem como uma proa e deslocam as primeiras fileiras |
| 06 | 290 ms | 90 ms | O sol se completa com o segundo impacto |
| 07 | 380 ms | 100 ms | A folha próxima inclina e exibe as alças |
| 08 | 480 ms | 100 ms | A frente freia no alcance válido, sem novo empurrão |
| 09 | 580 ms | 100 ms | A primeira ala fecha e o vão fica visível |
| 10 | 680 ms | 110 ms | A outra folha recolhe sob o escudo |
| 11 | 790 ms | 90 ms | O braço recebe o peso no punho atual |
| 12 | 880 ms | 80 ms | O fecho trava e a postura volta à guarda |

Aos 960 ms, o sprite normal reassume a mão. O atlas de combate em [aurora-gate.png](../../../src/aurora-gate.png) mede 1024 × 2304 px. Cada traje ocupa quatro colunas e cada direção ocupa três linhas. A célula mede 128 × 96 px, com contato local em (64, 66). A frente avança continuamente com a simulação. O retorno segue a mão sem colisão. O jogo compõe escudo e corpo em camadas. As imagens de 192 × 192 px por pose são provas compostas da prévia.

## Regras da versão em teste

- O portão tenta abrir 96 unidades à frente e 24 para cada lado. O cálculo do alcance usa o raio real do herói. Uma parede pode encurtar o percurso. Abaixo de 48 unidades livres ou sem ameaça comum à frente ou em contato, a tentativa conserva a carga.
- Entre 150 e 480 ms, cada comum atingido recebe, uma única vez, um deslocamento lateral ao longo de 135 ms. Os destinos são reservados. Se o ponto diretamente ao lado estiver ocupado, a simulação procura alternativas próximas na mesma margem e depois na oposta. Sem espaço, o inimigo permanece. A trajetória não atravessa parede.
- Disparos comuns cruzando a frente são interceptados sem reflexão. A proteção pessoal contra contato e tiros comuns dura 800 ms desde o comando. A Guarda de retorno mantém seus próprios 6 s de recarga. Uma defesa pelo portão não consome a guarda.
- O golpe não dá dano, XP, moedas, abates ou saque. Itens antigos permanecem. Armas, slime e talento seguem com suas regras normais. Elites, oficiais e perigos de cenário conservam seus efeitos. Chefes, rituais e Ceifador bloqueiam o comando inclusive perto da transição.
- Primeira carga após a escolha do nível 5. Segunda ao chegar ao nível 18 ou completar 4 minutos de jogo. Se o nível 5 vier depois desse marco, o novo marco de tempo fica 30 s adiante. Há 30 s entre usos e duas cargas no total, inclusive ao reviver ou avançar ciclos no Infinito.

## Verificações

A bateria inicial tinha 256 testes. A versão integrada passou nos 272 testes e na compilação. A verificação inclui limites de 47, 48 e 96 unidades, diagonais, lados ocupados, disparo rápido, passo longo, troca de rumo, contagem de recompensas e transições a 30, 60 e 120 Hz. O Vite ainda avisa sobre o tamanho do pacote principal. A textura principal em PNG indexado ocupa 85.044 bytes. O gerador decodifica o resultado e compara os pixels.

Testes em Chromium com toque simulado cobriram 390 × 844, 844 × 390, 320 × 568 e 667 × 375, troca de lado do controle virtual, cancelamento e dois dedos. O controle padrão Xbox foi simulado, incluindo remapeamento, botão segurado e reconexão. Sem teste físico em GameSir ou Android. Com 150 inimigos e uma área de desenho de 584 × 270, a mediana local do desenho foi de 1,22 ms sem o efeito e 1,30 ms com ele. Isso mede somente a renderização nesse ambiente.

### Ensaio de fuga nas Ruínas

Foram usadas 128 sementes, cada uma executada com e sem o portão. Nível 5, 35 de vida, espada, 65 inimigos a 17–69 unidades, início aos 83 s e rota de dez segundos a 60 Hz. O agente segue para a direita por 76 passos e depois percorre uma curva fixa. O comando é imediato. A simulação não representa jogadores humanos.

| Medida | Sem especial | Com especial |
|---|---:|---:|
| Avançou 90 unidades em até 1,5 s | 128/128 | 128/128 |
| Avançou e não tomou dano nos primeiros 2 s | 0/128 | 117/128 |
| Vida perdida em média nos primeiros 2 s | 8,78 | 0,75 |
| Sobreviveu até 10 s | 77/128 | 120/128 |
| Mediana até o próximo cerco após a abertura | 4,70 s | 4,93 s |

A abertura foi marcada após 0,5 s quando restaram menos de três inimigos num raio de 30 unidades. Um novo cerco exigia pelo menos seis no mesmo raio. A rota já permitia avançar nos dois grupos. O ganho principal foi atravessar com menos dano. A cena da parede e os testes automatizados validam a interceptação de tiros separadamente.

Para o primeiro teste humano, sugiro manter 96 × 48, 800 ms de proteção e duas cargas. Observar se o jogador percebe que precisa atravessar por conta própria e se a proteção torna a saída fácil demais quando a arma já está evoluída.

## Reprodução

Na raiz, use Node 24 e as dependências do projeto. Para as verificações visuais, disponibilize Playwright e aponte CHROME para Chromium. Para regenerar os sons, instale NumPy, SciPy e FFmpeg.

```sh
npm ci
node tools/aurora-atlas.mjs
python tools/aurora-sfx.py
npm test
npm run build
node lab/build.mjs
node lab/art.cjs
node lab/mobile.cjs
node lab/phaser.cjs
node lab/capture-qa.cjs
node lab/performance.cjs
SEEDS=128 node tools/aurora-balance.mjs
```

A página offline sai na pasta acima do projeto. O estudo de antes e depois registra capturas históricas e fica preservado ao regenerar as pranchas. Para recapturar os vídeos, execute `node lab/movie.cjs Paisagem Retrato` e depois `python lab/mix.py`. O roteiro mostra o cerco em velocidade normal, a reprise com o outro traje, a recusa diante da coluna, o bloqueio da flecha e a tentativa contra o Guardião. A prévia usa os efeitos sonoros e dispensa a trilha para facilitar a revisão das pancadas.

Aguarde aprovação do Cavaleiro antes de publicar ou iniciar outro personagem.
