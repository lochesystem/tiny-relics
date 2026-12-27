# Tiny Relics • Direção de arte do combate

Ao planejar uma arma, perk, evolução, fusão ou maldição, inclua no escopo a animação em combate e como o jogador vai reconhecer o efeito. Use o arsenal clássico de `src/combatArt.ts` e a revisão das Dunas da 0.5.2 em `src/surfArt.ts` como referências de acabamento.

## Antes de implementar

- Descreva a silhueta, o material, a paleta e o movimento que distinguem o ataque na escala real do jogo. Para uma fusão, identifique o traço herdado de cada arma e o gesto novo da combinação.
- Defina as poses de preparação, execução, contato e dissipação. Sincronize o contato com o dano, a defesa ou a cura. Para efeitos passivos, indique o evento que ativa o sinal visual e quando ele termina.

## Durante a implementação

- Desenhe sprites de combate próprios em resolução nativa, com contorno, volume, luz e pixels nítidos. Reserve os ícones de inventário para a interface. Use pontos, círculos e partículas como acabamento. O gesto principal precisa ser legível por si só.
- Use os 12 quadros do atlas como referência de ritmo. Varie a duração conforme o peso da ação. Reaproveite quadros em cache. Em feixes de comprimento variável, trabalhe a origem, o corpo e o impacto.
- Mostre a mecânica no desenho. As presas do Dente de Rubi fecham sobre o alvo e a gota volta apenas quando há cura. Na Maré Reversa, os ponteiros mudam de sentido. Diferencie evoluções pela forma e pelo movimento, além da cor.

## Antes de entregar

- Inclua o efeito em **Ver ataques** na edição de treino. Compare com uma arma clássica e uma das Dunas em velocidade normal e a ½×. Revise os quadros para detectar cortes, saltos de posição e resíduos.
- Confira no tamanho de tela do celular, em fundos claros e escuros e em horda com outras armas. Preserve a leitura do herói, dos projéteis hostis e dos avisos dos chefes. Reduza partículas secundárias primeiro se houver sobrecarga.
- Estenda os testes do atlas e das mecânicas afetadas. Rode `npm test` e `npm run build`. Mostre uma prévia do combate real para avaliação visual e informe o que foi testado.

## Heróis e talentos

- Use o Aventureiro como referência de anatomia e o Cavaleiro como referência de acabamento. Antes de avançar pelo elenco, compare frente, perfil em corrida, costas e traje em tamanho nativo e ampliado. Mostre a prancha durante a produção.
- No perfil, redesenhe a linha da testa, franja, olho visível, nariz, queixo e orelha. Confira ombro, cotovelo, punho, contato da mão com a arma e alinhamento das botas com o quadril. Faça a passada e o balanço das mangas funcionarem mesmo sem arma equipada.
- Todo talento precisa de sprites próprios. Em src/talentFx.png, use sequências de 12 células com preparação, execução, contato e dissipação. Atualize tools/talent-atlas.mjs, regenere com Node e confira os limites em tests/talent-art.test.mjs. Relacione o contato ao acerto real e a gota à cura efetiva.
- Apresente o efeito como no vídeo de referência de 36 s. Mostre a ação em jogo, os quadros separados e a leitura em horda. Valide Ver ataques em 1× e ½×, inclusive quando a arma cobre o corpo. Confira a pausa e os modos com menos efeitos.


## Regra comum a todos os especiais de emergência

- Herde de Rescue e registre o especial em Run.special. Preserve o passo comum de Rescue.step. Em resolve, fixe a origem quando o golpe for confirmado e use clearCommon apenas nos comuns vivos da área própria. Preserve a imunidade de elites e chefes. Não conceda abates, experiência ou saque, exceto nas seis badaladas do Herdeiro. Elas contam abates e concedem o saque comum sem gerar baús lendários.
- Todo especial confirmado lança uma única onda de 360° a partir do centro do jogador no instante de emissão. Use ForcePush e forceArt compartilhados. Mantenha a duração da animação pelo menos igual ao atraso de emissão mais waveDuration e flight. Use reserved para dar prioridade a golpes que percorrem o espaço.
- A onda complementa os sprites exclusivos do herói. Teste contato, costas, fronteira, paredes, pausa, chefes e as regras de recompensa de cada especial em tests/force-push.test.mjs. Confira no cerco e na galeria. Veja docs/especiais/force-push/README.md.
