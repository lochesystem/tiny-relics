# Tiny Relics • Caminho até a versão 1.0

**Twin Tails · Versão 0.9.7 · Movimento por toque**

**Publicação**

Publicar as atualizações do Tiny Relics no GitHub Pages após os testes, sem pedir nova confirmação. Manter `?teste=mapas` e `?teste=ceifador` no GitHub Pages até pedido explícito de remoção. Validar os dois perfis sem alterar o progresso da campanha normal.

Este é o registro de prioridades do projeto. Consulte o [histórico da 0.7.0](docs/0.7.0-validacao.md). A ordem abaixo vale mais que as estimativas, que são orçamentos iniciais e dependem de revisão visual, testes e escopo acordado.

A campanha já tem cinco biomas, 23 armas, slimes, evoluções, fusões, pactos, cinco sinos, Ceifador e Infinito. Até a 1.0, reservar novos biomas, armas e chefes para depois do lançamento. Priorizar clareza, profundidade do que existe, acabamento e confiança no progresso salvo.

## 0.7.0 • Aprender jogando — orçamento de 2 h

- [x] Resolver sobreposições na Coleção, separar consulta de seleção e revisar tipografia e navegação nas telas principais.
- [x] Oferecer tutorial opcional em etapas, com setas, objetivos contextuais, saída imediata e repetição por assunto.
- [x] Explicar armas, passivas, combinações, evoluções, fusões, slimes e desbloqueios com exemplos reais.
- [x] Revisar HUD e resultados com desempenho por fonte de dano.

**Validação** testes automatizados, navegador móvel simulado e controle virtual passaram. Antes do lançamento 1.0, conferir em aparelhos físicos e observar alguém sem instruções tentando iniciar uma partida, entender a próxima melhoria, voltar, pular o guia e consultar uma receita. [Escopo original](docs/0.7.0.md) · [Evidências e pendências](docs/0.7.0-validacao.md).

## 0.8.0 • Personagens e maestria — 2 h com extensão opcional até 3 h

[Prompt da 0.8.0 • Heróis da Fogueira](docs/0.8.0.md) · [Validação e pendências](docs/0.8.0-validacao.md).

- [x] Integrar Aventureiro (equilíbrio), Cavaleiro (defesa e reflexão), Feiticeira (magia e recarga), Caçadora (projéteis e velocidade), Domador (slimes) e Amaldiçoado (risco e roubo de vida).
- [x] Integrar um sétimo personagem secreto pela vitória contra o Ceifador. Especificar desbloqueios, sprites e animações próprios.
- [x] Maestrias com desafios, visuais e efeitos cosméticos. Evitar inflação de poder permanente. Conferir compatibilidade com as afinidades das armas iniciais.

**Para fechar** avaliar o equilíbrio em partidas humanas, validar em aparelho físico.

## 0.9.0 • Parte 1 — Revisão artística e efeitos de combate · 60 minutos

[Prompt completo da primeira parte](docs/0.9.0.md) · [Cobertura, evidências e pendências](docs/0.9.0-validacao.md). Revisão prioritária validada em Chromium. Falta a conferência contínua das variantes indicadas no inventário.

- [ ] Auditar os cinco biomas, criaturas comuns, elites, heróis, slimes, chefes, entradas, mortes e ambiente. Usar o Ceifador, Iria e Vésper revisados como referência.
- [ ] Revisar as 23 armas, evoluções, fusões, talentos, passivas com efeitos visíveis e pactos. Conferir cada gesto em escala de jogo e em horda.
- [x] Corrigir primeiro arte quebrada e sinais enganosos. Apresentar imagens durante a produção, validar em movimento e documentar o antes e depois.
- [ ] Conferir a leitura de ícones e da HUD durante o combate. Manter o polimento geral de menus, transições, conquistas e celebrações no backlog de acabamento.

- [x] 0.9.1 • Corrigir os apoios das três elites da Geleira e redesenhar as três do Campanário. Conferir 144 quadros e as barras de vida na arena.
- [x] 0.9.2 • Renovar o Campanário com mecanismos em movimento, passadeiras, rosáceas e cinco peças animadas, preservando as colisões.
- [x] 0.9.3 • Floresta da Lua com santuários, quatro mosaicos lunares, riachos, copas e margens animadas, preservando 81 colisões.
- [x] 0.9.4 • Dunas de Vidro com pegadas na areia, oásis, palmeiras, faróis e bancas, preservando 68 colisões.
- [x] 0.9.5 • Fogueira em camada única e abertura sem pôster de reprodução no Android.
- [x] 0.9.6 • Flecha de brasa em três etapas e herói estável na prévia das armas.
- [x] 0.9.7 • No toque sem controle conectado, velocidade máxima 7% maior a partir de 95% do raio do analógico virtual, em retrato e paisagem. Teclado, mouse e controles mantêm a resposta anterior.

## 0.9.0 • Parte 2 — Acampamento Vivo · opcional, por último

- [ ] Reavaliar depois da parte artística. Sem orçamento reservado nesta hora e sem bloquear a 0.9.5.
- [ ] Se aprovado, mostrar slimes descobertos, armas em suportes, recrutas, sinos, troféus e a foice após a vitória. Comparar o acampamento inicial e o completo, incluindo as pequenas ações junto à fogueira.

**Adiado, sem versão definida** — identidade sonora, trilhas de biomas e chefes, transições musicais, sinais de raridade, evolução e fusão, limite de sons simultâneos. Preservar o áudio atual.

## 0.9.5 • Confiabilidade e balanceamento — 3 a 5 h iniciais

- [ ] Avisar sobre falha de salvamento, exportar/importar progresso, validar versões e dados inválidos, recuperar uma partida interrompida. Testar migração de saves reais sem sobrescrever o original.
- [ ] Avaliar combinações dominantes e fracas, curva entre mapas, economia, chefes e Ceifador. Comparar jogadores iniciantes e experientes.
- [ ] Medir desempenho, memória, aquecimento e estabilidade em aparelhos físicos e em sessões do Infinito de 30, 60 e 120 minutos. Diferenciar simulações de medições reais.

**Para fechar** demonstrar restauração, interrupção e retorno, registrar aparelhos e resultados. Perda de progresso ou bloqueio da campanha interrompe a preparação para lançar.

## 1.0.0 • Lançamento — 3 a 5 h iniciais de produção final

- [ ] Introdução pulável de cerca de 20 s em pixel art sobre os sinos. Final com o mundo retomando o movimento, cinco badaladas, foice, créditos e retorno ao acampamento transformado.
- [ ] Português e inglês, créditos, procedência e licenças de arte, fontes e áudio. Revisar ícone e identidade final.
- [ ] Trailer, capturas, página do jogo, web final, APK de validação e AAB de distribuição Android. Preparar e testar o caminho de atualização.
- [ ] Separar atalhos de validação da distribuição comercial, preservando os dois perfis na edição de testes. Conferir que o progresso da campanha continua íntegro.

**Para fechar** validar instalação limpa, atualização, partida completa até o final e pós-jogo. Registrar pendências e obter aprovação para distribuição. Os orçamentos não incluem espera por testes externos ou análise de lojas.

## Como manter

Ao concluir cada marco, marcar apenas entregas verificadas, atualizar a base e o próximo marco, anexar o commit, evidências e pendências. Registrar mudanças de prioridade aqui. Uma versão de teste continua em teste até passar pelos critérios e receber aprovação. Antecipar correções críticas de dados ou travamentos em qualquer marco.
