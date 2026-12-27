# Amaldiçoado · Pacto Incandescente

Prévia de substituição de A Fera do Avesso sobre a versão 0.9.16. O jogador controla o corpo transformado durante seis segundos. As armas da build continuam funcionando. O especial não consome vida.

[Vídeo de 24,8 s](Pacto-Incandescente-Amaldicoado.mp4) · [HTML offline](Tiny-Relics-Pacto-Incandescente.html) · [Prancha ampliada](Pacto-4x.png) · [Trajes](Pacto-Trajes.png)

![Momentos da transformação](Pacto-1x.png)

## Como testar

Baixe o HTML e abra no navegador. Escolha **Jogar o cerco**. Quando a horda fechar, toque no punho, aperte F ou use X no controle. Continue se movendo depois do grito. O botão exibe a contagem regressiva. **Ver em ação** reproduz uma rota programada. Escolha Lua de sangue e vida baixa para ver a geleira. **Ver quadros** permite inspecionar doze momentos do golpe.

## Combate

- Aos 380 ms, a abertura da boca, o grito e o impulso compartilham o instante de contato. O grito elimina os comuns alcançáveis até 46 unidades. O impulso se expande até 192 unidades a partir do ponto de emissão.
- A forma dura de 380 a 6.380 ms. A animação de retorno termina aos 6.740 ms. A proteção contra contato e disparos comuns termina aos 710 ms do comando. Aumentar o sprite mantém a colisão original.
- Os Punhos do Pacto buscam o comum visível mais próximo até 172 unidades. Há 150 ms de preparação. Se o alvo continuar válido, o disparo segue em linha reta e explode sobre o primeiro comum atingido, eliminando também comuns alcançáveis até 21 unidades desse alvo. A nova busca começa pelo menos 610 ms depois do disparo. O último golpe precisa caber no tempo restante.
- A onda e os punhos respeitam obstáculos e poupam elites e oficiais. A ativação fica bloqueada contra chefes, Ceifador e ritual. Nenhuma eliminação do especial rende XP, saque, abates ou cura. As armas normais preservam o Pacto rubro.
- A primeira carga chega no nível 5. A segunda chega no nível 18 ou aos quatro minutos. Continuam valendo o limite de duas cargas e o intervalo de 30 s.

## Arte e validação

Adaptação do GIF de 93 quadros fornecido para o projeto. Os sprites preservam a grade de 100 × 100 px. O atlas usa as poses do GIF, paletas próprias, contorno, mandíbula redesenhada, fogo de transição, projétil e impacto. A corrida lateral usa o espelhamento conforme a direção horizontal. Os separadores vazios do GIF ficam fora das sequências. Guarde o GIF original para regenerar o atlas com Node e FFmpeg. Os PNGs necessários ao jogo já estão incluídos.

| Cena | Eliminados pelo grito | Afastados | Punhos lançados | Eliminados pelos punhos |
| --- | ---: | ---: | ---: | ---: |
| Floresta | 16 | 47 | 7 | 17 |
| Geleira | 20 | 44 | 7 | 7 |

Resultados da demonstração com semente 712. Os totais dependem da rota e da posição dos alvos. O vídeo inclui os dois cercos completos e uma reprise parcial a meia velocidade. No registro de áudio, grito e impulso coincidem nos quadros 164, 718 e 1044, com numeração iniciada em zero.

339 testes passaram. Build validado com aviso de tamanho do pacote do Vite. Cobertura de 20, 30, 60 e 120 Hz, bloqueios, interrupção por chefe, perda de foco em pleno voo, contagem regressiva, retorno e ausência de recompensa. Chromium em Linux com toque e gamepad simulados, sem teste em Android físico.

Para reproduzir a partir da raiz, use Node 24, Playwright e Chromium indicado por CHROME. A montagem de áudio requer Python, NumPy e FFmpeg. As saídas do laboratório são gravadas acima da pasta do repositório.

```sh
npm test
npm run build
node fera-lab/build.mjs
node fera-lab/gallery.cjs
node fera-lab/continuity.cjs
node fera-lab/mobile.cjs
node fera-lab/phaser.cjs
node fera-lab/boards.cjs
node fera-lab/movie.cjs Amaldicoado
python fera-lab/mix.py
```
