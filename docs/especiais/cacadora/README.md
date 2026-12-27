# Caçadora · Rasante de Outono

[Vídeo em 60 fps](Rasante-de-Outono-Cacadora.mp4) · [Prévia offline](Tiny-Relics-Rasante-de-Outono.html) · [Quadros em 1×](Rasante-1x.png) · [Ampliação em 4×](Rasante-4x.png) · [Antes e depois](Rasante-Polimento.png)

Baixe o HTML pelo botão de download do GitHub e abra no navegador. Em **Jogar o cerco**, a Caçadora já está no nível 5. Mire com o direcional e toque no açor, aperte F ou use X no controle padrão. Em **Ver em ação**, o traje verde mostra a Floresta da Lua e o traje Asa de outono mostra a Geleira dos Ecos. Toque em 1× para rever a ½×. **Ver quadros** permite trocar traje, direção, ampliação e fundo. A prévia roda isolada e não grava o progresso da partida.

## O que observar

No assobio, a Caçadora oferece a luva. As garras fecham no terceiro quadro. O voo começa aos 150 ms, percorre até 112 unidades e varre 16 de cada lado do eixo. Aos 420 ms, a bota toca o solo, a direção volta ao jogador e a onda se expande a partir do ponto de pouso. O raio chega a 192 em 460 ms. A proteção contra contato e tiros comuns dura 600 ms desde o comando. A pena termina de cair aos 900 ms.

Uma ameaça comum deve estar a até 56 unidades. Sem direcional, vale a orientação anterior. Paredes, bordas e elites limitam a rota. Uma saída com menos de 40 unidades preserva a carga. Atravessar o cerco não carrega o Passo de vento, não atrai cristais e não abre baús em pleno voo. O slime continua agindo. Elites resistem ao golpe e ao empurrão. Chefes, ritual e Ceifador bloqueiam o especial.

A primeira carga vem após a escolha do nível 5. A segunda chega no nível 18 ou aos 4 minutos, com espera de 30 s para o marco de tempo se a primeira vier tarde. São duas por partida, com pelo menos 30 s de jogo entre usos.

## Teste de cerco

[Conferir a área do rasante, o pouso e a frente da onda](Rasante-Contato.png)

O [registro das quatro execuções](Rasante-Cerco.json) compara a mesma semente e os mesmos comandos de direção, com e sem ativação. A leitura abaixo foi feita 1,2 s após o comando. A contagem local usa distância inferior a 56 unidades. O total afastado inclui os comuns alcançados pela onda maior.

| Cenário | Perto sem uso | Perto com uso | Eliminados pelo açor | Afastados | Vida sem uso | Vida com uso |
|---|---:|---:|---:|---:|---:|---:|
| Floresta da Lua | 24 | 0 | 7 | 52 | 52 | 62 |
| Geleira dos Ecos | 24 | 0 | 7 | 51 | 37 | 60 |

O XP ficou em 8 e o placar em zero nos dois cenários com uso nessa janela. Testes isolados confirmaram zero XP, saque, moedas e abates creditados pela varredura. Após 2,7 s já havia 12 inimigos próximos nas duas execuções com uso. É uma oportunidade curta de fuga.

Na revisão de arte, a asa dianteira passou para trás do capuz e a luva ganhou uma camada separada. As botas agora se recolhem no voo lateral. A prancha de polimento mostra a versão inicial acima e a revisada abaixo.

## Reprodução

Com Node 24 e as dependências do projeto, rode `node tools/rasante-atlas.mjs`, `npm test`, `npm run build` e `node rasante-lab/build.mjs`. O HTML sai no diretório pai. Os efeitos sonoros originais podem ser recriados com `python tools/rasante-sfx.py`, NumPy, SciPy e FFmpeg.

Os scripts gallery.cjs, mobile.cjs, phaser.cjs e pressure.cjs em rasante-lab usam Playwright e Chromium configurado por CHROME. Para o vídeo, rode `node rasante-lab/movie.cjs Cacadora` e `python rasante-lab/mix.py`. O MP4 inclui duas execuções em velocidade normal e duas reprises lentas com os efeitos sincronizados.

Passaram 308 testes e a compilação. A galeria foi conferida em 384 combinações, com os 12 quadros visíveis nas duas velocidades. O teste no navegador incluiu toque simultâneo em quatro resoluções, teclado, controle simulado, remapeamento, pausa e bloqueio no chefe. O teste integrado abriu Ver ataques na edição de treino e acionou o especial na partida. Falta a avaliação em celular e controle físicos. Esta revisão é uma prévia da 0.9.13, sem publicação em produção.
