# Herdeiro • Réquiem da Morte

Prévia isolada sobre 64b2653. Com Node 24, execute `npm ci`, `npm test`, `npm run build` e `node requiem-lab/build.mjs`. O último comando gera Tiny-Relics-Requiem.html na pasta acima do projeto. Abra no navegador. O treino usa um perfil temporário de nível 5, cerco repetível e ganho de nível suspenso.

Em **Jogar o cerco**, use o sino, F ou X. Mova com toque, teclado ou analógico. Em **Ver em ação**, o personagem se move e ativa sozinho para comparação. Pause para avançar um quadro. O som começa desligado.

A ativação protege imediatamente. O impulso parte aos 120 ms. Aos 5, 10, 15, 20, 25 e 30 segundos de simulação, o sino remove os comuns em todo o mapa e os disparos comuns identificados. Os abates dão moedas, cristais de XP e os drops condicionais normais de fruta e flor. A badalada não gera baús lendários nem remove baús já existentes. Elites sobrevivem. A sexta badalada termina a proteção. O ataque volta aos 35 s. O relógio usa tempo de jogo e respeita pausa e congelamentos de impacto.

O desenho usa deathArt e bell do ritual, composição semitransparente, seis sinos e um ciclo articulado de cinco segundos amostrado a 60 Hz. O traje Eclipse mantém a paleta do personagem. A prévia não muda o perfil salvo.

340 testes passaram, incluindo as seis badaladas a 20, 30, 60 e 120 Hz, impulso único, imunidade, bloqueio de chefe e recuperação. Compilação concluída. Testado em Chromium com toque simulado, teclado, troca de traje e pausa. Android e GameSir físicos ainda precisam de validação.
