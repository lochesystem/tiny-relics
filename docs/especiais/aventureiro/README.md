# Aventureiro · A Última Tralha

Prévia de arte para revisão sobre a versão 0.9.7 (`1eee5e6`). A carranca de madeira salta da mochila e abre uma saída no cerco. O especial remove os inimigos comuns no raio sem gerar saque e preserva os chefes. Esta branch registra a arte sem ativar a habilidade no jogo.

![Doze quadros da abertura e do recolhimento da carranca](Tralha-Quadros.png)

## Storyboard de referência

| Quadro | Início | Direção de animação |
|---|---:|---|
| 01 | 0 ms | Firma um pé, mete a mão sob a alça e ergue uma sobrancelha. |
| 02 | 40 ms | A fivela salta. Uma orelha quadrada e um focinho gasto forçam a aba. |
| 03 | 80 ms | Duas patas de madeira se apoiam sobre os ombros. A mandíbula recua. |
| 04 | 120 ms | O leão abre a boca acima da cabeça. Quatro leques de juba se encaixam ao redor do herói, dentes de madeira voltados para fora. Resolva a limpeza. |
| 05 | 170 ms | As dobradiças batem no limite. Os cantos das tábuas revelam anéis da madeira e pregos. |
| 06 | 230 ms | O focinho se inclina para a câmera. O capuz e as tiras voam para trás. |
| 07 | 300 ms | A mandíbula fecha torta e a pata esquerda escapa do encaixe. |
| 08 | 380 ms | A metade traseira da juba se recolhe em sanfona por trás do herói. |
| 09 | 470 ms | A metade da frente dobra contra o peito do leão, revelando os pés. |
| 10 | 570 ms | O Aventureiro empurra o focinho de volta com a palma. |
| 11 | 680 ms | A última orelha prende na aba. Um toque rápido a solta. |
| 12 | 800 ms | A mochila assenta com a fivela balançando. A mão reassume a arma. |

O impacto ocorre uma única vez no quadro 04, aos 120 ms. A área fica centrada na posição do impacto enquanto o Aventureiro continua andando. A sequência termina aos 940 ms.

## Revisão da pixel art

Compare a leitura dos pés e do rosto durante a abertura da juba nas [escalas de jogo](Tralha-Escala.png) e no [traje Peregrino](Peregrino-Perfil.png). Consulte a sequência em [tamanho nativo](Tralha-1x.png) ou [ampliada em 4×](Tralha-4x.png).

![Estudo de silhueta e contraste](Tralha-Silhueta.png)

## Arquivos e reprodução

[Tempos.json](Tempos.json) registra as coordenadas e a duração de cada pose. A grade tem 4 colunas e 3 linhas, com células de 192 × 192 px e pivô local em (96, 96).

Na raiz do repositório, execute `npm ci` e depois `node tools/tralha-atlas.mjs`. O [gerador](../../../tools/tralha-atlas.mjs) recria quatro PNGs em `src/` para o protótipo.

- [Camada traseira](../../../src/tralha-back.png) atrás do sprite do herói
- [Camada frontal](../../../src/tralha-front.png) sobre o herói
- [Fragmentos](../../../src/tralha-flecks.png) do efeito
- [Ícone](../../../src/tralha-icon.png) do especial

As pranchas desta pasta são capturas de referência do protótipo e incluem a composição com o personagem. O gerador recria apenas os quatro arquivos acima.
