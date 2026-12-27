# Onda de impacto

O Aventureiro e o Cavaleiro usam a mesma onda circular. Na primeira linha, A Última Tralha. Na segunda, Portão da Aurora. Em cada linha, veja o cerco antes do especial, a expansão e a saída.

![Comparação de duas execuções nas Ruínas](Force-Push.png)

| Especial | Área que elimina comuns | Início da onda |
| --- | --- | --- |
| A Última Tralha | Círculo de raio 76 no rugido | 120 ms |
| Portão da Aurora | Corredor de largura 48 e comprimento de até 96 na direção do escudo | 290 ms |

O ataque principal remove os comuns sem acionar mortes normais, recompensas ou efeitos de abate. O escudo tem prioridade durante a varredura. O Cavaleiro ainda precisa de 48 unidades livres à frente. Ambos podem usar o especial se houver ameaça só na área externa.

A onda nasce no centro do herói, permanece ancorada no ponto de emissão e alcança 192 unidades em 460 ms. Cada comum atingido pela frente é lançado uma vez, sem dano, por 200 ms. Em campo aberto ele percorre no mínimo 144 unidades e termina a pelo menos 222 do centro. Obstáculos e bordas interrompem o deslocamento. Elites são imunes. Durante chefes o uso fica bloqueado.

## Conferência

Com as dependências instaladas, rode `npm test`, `npm run build` e `node lab/build.mjs`. Abra `../Tiny-Relics-Force-Push.html`, escolha o herói e use **Ver em ação** para repetir a cena ou **Jogar o cerco** para controlar. Toque no ícone ou use F ou X padrão. O botão de velocidade alterna entre 1× e ½× na demonstração.

O laboratório usa um cerco reproduzível. No teste o Aventureiro eliminou 40 e atingiu outros 24 com a onda. O Cavaleiro eliminou 10 e atingiu outros 53 com a onda. O contador de afastados registra contatos da onda, inclusive quando uma parede limita o percurso. Os totais variam conforme o posicionamento.

Com Playwright, Chromium (variável CHROME) e FFmpeg, rode `node lab/movie.cjs Paisagem Retrato`, `python lab/mix.py` com NumPy e `node lab/force-proof.cjs` para os vídeos e a prancha. O atlas de 12 quadros é gerado por `node tools/force-atlas.mjs`. O som usa `python tools/force-sfx.py` com NumPy, SciPy e FFmpeg.
