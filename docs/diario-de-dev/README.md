# Tiny Relics · Voz do Diário de Dev

A referência aprovada é o episódio 04, **Especiais v2**, de 54 segundos. O arquivo [voz.json](voz.json) registra a tomada usada na edição final. O jogo não carrega esse arquivo.

## Como gravar o próximo episódio

1. Use o objeto `sound` do JSON como entrada de `extend_audio` no Sound, com acesso ao perfil salvo indicado por `voice_id`. O ID identifica o perfil e não concede acesso. Use o perfil diretamente, sem anexar uma gravação anterior.
2. Mantenha a direção de voz em português brasileiro. Troque apenas a frase da direção que menciona a carteira de motorista pela intenção da nova abertura. Para a pronúncia, escreva “Táini Rélics” no roteiro e “Tiny Relics” nas legendas.
3. Grave tudo em uma tomada. Reserve os primeiros 8 s para duas falas de aquecimento. Na v2, a segunda prepara a pergunta que abre o vídeo. Marque as falas do episódio somando 8 s aos tempos da montagem. Ajuste `seconds` e o fim de `trim_seconds` para a duração do vídeo mais 8 s.
4. Remova o aquecimento antes da mixagem. Na v2, o trecho de 8 a 62 s vira o vídeo de 0 a 54 s. Confira se a voz se mantém natural desde a abertura e se o fim da última fala encaixa na primeira ao repetir.

## Mixagem da v2

Use o bloco `post` localmente. Ele fica fora da chamada ao Sound.

- Converta a voz em mono a 48 kHz usando a média dos canais. Corte o trecho e ajuste o nível antes e depois de aplicar `ffmpeg_eq` no FFmpeg.
- Para medir o nível, divida o sinal em janelas completas de 2.400 amostras. Calcule a potência média de cada janela. Selecione as janelas com potência acima de 1/70 da maior. O RMS é a raiz da média das potências selecionadas. Multiplique a voz pelo alvo de 0,167 dividido pelo RMS medido.
- Aplique rampas lineares de entrada e saída com as durações em amostras do JSON. Use a curva `0.83 * tanh(voz / 0.83)` e centralize a voz no estéreo.
- Na v2, a trilha teve RMS de 0,046 pelo mesmo cálculo, com janelas de 2.400 amostras estéreo por canal e saída linear de 300 ms. Some os efeitos sincronizados com o jogo e aplique `ffmpeg_mix_limiter` à mistura final.

A geração foi feita sem fixar uma semente. O perfil e os parâmetros podem ser reutilizados, mas a interpretação varia. Compare a abertura e uma fala mais empolgada com a v2 antes de fechar a edição. Guarde os áudios e os arquivos de continuação fora do repositório.
