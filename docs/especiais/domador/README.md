# Domador · Colo de Gigante

[Vídeo com som a 60 fps](Colo-de-Gigante-Domador.mp4) · [Treino offline](Tiny-Relics-Colo-de-Gigante.html) · [Prancha 1×](Colo-1x.png) · [Prancha 4×](Colo-4x.png) · [Ciclo de transporte](Colo-Transporte.png) · [Sete formas](Colo-Formas.png)

Baixe o HTML e abra no navegador. Em **Jogar o cerco**, ande com o direcional e toque no botão do slime com o segundo dedo, use F ou o X padrão. Em **Ver em ação**, o traje do Domador abre a floresta e Mel silvestre abre a geleira. Alterne entre 1× e ½×. **Ver quadros** permite conferir as 20 poses em quatro direções e dois trajes. No jogo completo, procure o último item em Ver ataques. O treino usa um perfil separado.

## Cinco segundos no colo

A proteção contra contato e tiros comuns começa no comando. Aos 320 ms as palmas eliminam os comuns a até 38 unidades com caminho livre, sem recompensas. Uma única onda circular parte desse ponto e atinge 192 unidades em 460 ms. Cada inimigo atingido leva 200 ms para ser afastado. A dupla mantém a direção, a velocidade e a inércia do terreno.

O transporte começa aos 480 ms e dura 5 segundos de simulação. As palmas descem aos 5,08 s. A proteção termina aos 5,48 s e o companheiro volta à animação normal até 5,84 s. Pausa e congelamentos de impacto suspendem o relógio. A saída procura um ponto livre a até 12 unidades. Se não houver espaço, o jogador fica no lugar e pode voltar a sofrer dano. Elites e perigos do cenário continuam ativos. Chefes, ritual e Ceifador bloqueiam o comando.

A primeira carga chega no nível 5. A segunda chega no nível 18 ou aos 4 minutos, o que ocorrer antes. Se a primeira vier depois dos 4 minutos, o marco de tempo passa a contar 30 s da primeira concessão. Intervalo mínimo de 30 s entre usos, duas cargas por partida. Exige um comum vivo a até 52 unidades. Se a ameaça sumir antes do impacto e a proteção não tiver sido usada, a reserva volta.

## Revisão visual

- No primeiro desenho, as asas pareciam soltas nas formas Espectral e Arco-Íris. As raízes agora ficam atrás da massa, junto às bochechas. O ciclo tem oito apoios de 80 ms com atraso nos acessórios.
- As pernas cobriam o sorriso na pancada. O Domador agora recolhe as botas acima da borda, as palmas se apoiam no gel e descem gradualmente no aviso final mesmo com o direcional solto.
- O primeiro e o último quadro usam o companheiro da partida. O salto em andamento fornece a posição inicial. Se não acertou, os cinco cristais ficam disponíveis para um salto posterior. Um golpe já resolvido não é repetido.

## Cerco reproduzível

[Dados por momento, com vida, posições, tiros bloqueados, XP, baixas, moedas, cristais no chão e baús](Colo-Cerco.json). As quatro amostras correspondem ao comando, ao passo do impacto, a 1,2 s e a 5,91 s ou morte anterior. Cada par usa a mesma semente, rota e equipamento. A coluna de proximidade conta comuns vivos a menos de 56 unidades.

| Partida | Vida inicial | Vida a 1,2 s | Próximos a 1,2 s | Eliminados pelo especial | Afastados | Vida final da amostra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Floresta sem uso | 62 | 52 | 5 | 0 | 0 | 19 |
| Floresta com uso | 62 | 62 | 0 | 12 | 51 | 30 |
| Geleira sem uso | 60 | 38 | 3 | 0 | 0 | 0 |
| Geleira com uso | 60 | 50 | 0 | 12 | 52 | 32 |

Nos dois impactos o XP ficou em 8 e os contadores de abates, moedas, cristais no chão e baús ficaram zerados. O combate normal prosseguiu e produziu dois abates na floresta até a amostra final. Estes dois cercos medem situações específicas.

## Verificação

318 testes passaram em npm test, incluindo os quatro especiais anteriores e o relógio do Domador a 20, 30, 60 e 120 Hz. npm run build concluiu com aviso de tamanho do pacote JavaScript. A galeria passou por 2.240 combinações de pose, traje, forma, direção e zoom sem células vazias ou recortes nas bordas. Chromium simulou retrato e paisagem, dois dedos, controle remapeado, reconexão, pausa e perda de foco. O treino integrado foi aberto em perfil separado. Sem teste em telefone ou GameSir físico.

Para reproduzir, execute node tools/colo-atlas.mjs e node colo-lab/build.mjs na raiz. Os scripts em colo-lab usam Playwright e a variável CHROME para localizar o navegador. Execute gallery.cjs, mobile.cjs, phaser.cjs, pressure.cjs, continuity.cjs e boards.cjs com Node. Para o vídeo, use node colo-lab/movie.cjs Domador e depois python colo-lab/mix.py com NumPy e FFmpeg disponíveis. Os arquivos de revisão saem no diretório pai. O banco de efeitos é gerado pelo build da prévia.
