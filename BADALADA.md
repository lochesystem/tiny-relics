# A Sexta Badalada • 0.6.0

## Arte e leitura dos golpes

As armas têm ícones próprios no arsenal. Em combate, o desenho acompanha a posição e o instante de contato calculados em Midnight. Os sons usam os efeitos do projeto. O treino usa o mesmo combate e controla a frequência dos passos da simulação.

| Arma | Gesto, contato e dissipação | Evolução e fusões |
| --- | --- | --- |
| Pena Boreal | Pluma azul de haste dourada. O primeiro disparo risca a faixa, o segundo repete o caminho depois de 0,36 s. As linhas curtas somem com a ponta. | Aurora de Marfim abre três trajetórias. Asas da Nevasca cria gelo nas pontas. Flecha Migratória acrescenta pontas claras e amplia o leque. |
| Cristal de Eco | A borda fria antecipa cristais radiais. O estalo de vidro acompanha a erupção e as pontas recuam. | Catedral de Gelo fecha outra coroa de fora para dentro. Rosa Polar marca o floco com entalhes laterais. |
| Malho do Ocaso | Cabeça de cobre com aros dourados. Desce em rotação, bate, empurra e deixa fissuras que perdem brilho. | Forja Solar prolonga duas rachaduras. Martelo do Meio-Dia solta pesos em sentidos opostos. Favo de Brasa deixa células de cera. |
| Pêndulo de Cobre | A corrente de elos acompanha o peso de bronze em arco. O timbre de sino marca o lançamento e o rastro afina atrás do peso. | Pêndulo Gêmeo cruza dois pesos. Lua de Bronze deixa três luas percorrerem o arco. |
| Foice do Ceifador | O fio turquesa polido abre um arco e volta por dentro. A ida marca, o retorno consome as marcas. O som curto da lâmina contrasta com a badalada hostil. | Colheita Eterna acrescenta uma segunda lâmina. Lua Carmesim fecha as presas no retorno e devolve gotas apenas quando há cura. |
| Lanterna do Limiar | Almas violetas saem em sequência com cauda ondulada e som de magia. Cada impacto pode alimentar a próxima salva. | Cortejo das Cinzas queima o chão. Vitral das Almas bifurca os raios no fim do voo. |
| Agulha do Destino | A agulha projeta um fio rubi entre dois nós ou até uma âncora no chão. O fio pulsa, transfere dano e perde opacidade. | Tear do Ocaso repete o corte. Segundo Perdido grava a linha e desenha um mostrador no centro. |

Iria abre as asas, projeta a queda e prende as garras no gelo quebrado. Na segunda fase, um reflexo acompanha a repetição do mergulho. Vésper tensiona a corrente e desloca o peso de bronze. A martelada conduzida ao sino deixa o elmo exposto. O Ceifador segura uma lâmina de dentes internos. A linha dourada acompanha a mira até os 0,5 s finais. O sinal de travamento precede a investida. As cópias não têm sombra. O sino falso é translúcido e perde a forma quando o jogador se aproxima.

## Reproduzir

Use Node 24 e npm ci. Execute npm test e npm run build. Para a campanha portátil, execute node tools/portable.mjs Tiny-Relics-0.6.0.html --release. Para o treino, execute npx vite build --mode showcase e depois node tools/portable.mjs Tiny-Relics-0.6.0-Treino.html. Cada build substitui dist. Execute npm run build novamente antes de distribuir a campanha.

O salvamento usa a origem do navegador. A campanha preserva a chave twin.tiny.v1 e migra para o esquema 3. O treino usa twin.tiny.dunes.preview. Abrir o HTML local não importa automaticamente o armazenamento do site. O jogo salva progresso permanente, sem restaurar uma partida em andamento.

## Validação

- node --experimental-strip-types tests/bell-balance.mjs simula quatro combinações com esquiva programada, em arena sem obstáculos. A semente é 777. As durações incluem o encerramento da luta.
- Acrescente idle para manter o jogador parado. As duas primeiras combinações caíram em 14,42 s para a Foice Errante. As outras duas caíram em 17,72 s para a Colheita.
- Acrescente long para executar doze ciclos com invulnerabilidade, equipamento avançado, menus automáticos e sem renderização. O objetivo é medir a continuidade do modo e os limites de entidades. A execução chegou a 3.600,08 segundos com picos de 77 inimigos, 30 disparos e 92 efeitos.
- Os testes de 30, 60 e 120 Hz variam a quantidade de passos de simulação por quadro. O passo interno é de 1/60 s. Esses testes não medem FPS em aparelhos físicos.

| Combinação com esquiva | Duração até a vitória | PV restantes | Aberturas |
| --- | ---: | ---: | ---: |
| Espada inicial, nível 2 | 368,50 s | 7 | 44 |
| Três armas, nível 6 | 114,72 s | 34 | 14 |
| Quatro armas evoluídas | 99,57 s | 100 | 12 |
| Seis armas evoluídas e bônus elevados | 85,18 s | 100 | 10 |

O teste visual usou Chromium em janelas de 390 × 810, 854 × 393 e 880 × 440. O controle virtual exerceu confirmação, pausa e retorno. A inspeção de bordas cobriu 184 quadros de ícones e 528 quadros de criaturas. O vídeo foi capturado durante o desenvolvimento, com encontros preparados, cortes de tempo e trechos em câmera lenta.

## Perfis de teste

Acrescente `?teste=mapas` ou `?teste=ceifador` à URL desta versão. Sem flag válida a campanha usa o progresso normal. Para gerar o HTML de validação com o primeiro perfil selecionado por padrão, execute `npx vite build --mode validation` e `node tools/portable.mjs Tiny-Relics-0.6.0-Validacao.html --release`.

Mapas livres começa com cinco regiões acessíveis e nenhum sino. Confronto final começa com os cinco sinos e sem vitórias contra o Ceifador. Os atalhos de combate usam o equipamento evoluído do treino no nível 25. Jogar do início mantém a progressão de uma partida comum. Os atalhos simulam a passagem do tempo e a entrada no duelo não contabiliza outra vitória local. A troca pelo menu vale para a sessão. A flag da URL seleciona o perfil ao recarregar. Reiniciar perfil pede confirmação e afeta só o teste atual.
