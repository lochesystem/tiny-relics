# Salão das Lendas

A web, a instalação offline e os APKs de teste usam apenas marcas locais. O novo histórico fica em `twin.tiny.v1.legends` e preserva as cinco melhores partidas por filtro. O recorde anterior de sobrevivência continua no save. O relógio começa na entrada do Infinito. Cada ciclo completo vale 300.000 ms e o aberto vale até 299.990 ms, em passos de 10 ms. O intervalo vale zero adicional. As janelas locais usam UTC−7 e domingo como início da semana. O serviço controla as janelas oficiais.

## Preparar o teste interno

1. Vincule o projeto Play Games ao pacote de loja `com.lochesystem.tinyrelics`, registre o certificado SHA-1 de assinatura do app distribuído pelo Play e cadastre as contas de teste. Verifique o acesso dos testadores à faixa interna e ao projeto de jogos.
2. Crie 16 placares de tempo em milissegundos, **maior primeiro**. Configure a proteção contra adulteração disponível no Console. Confira cada correspondência com outra pessoa antes do envio. O validador detecta lacunas e repetições, mas um ID válido pode estar associado ao placar errado.
3. Fora do repositório, prepare um JSON com `appId` (string numérica do projeto de jogos) e `boards` (objeto). Para cada prefixo `classic_` e `carry_`, use as chaves terminadas em `all`, `aventureiro`, `cavaleiro`, `feiticeira`, `cacadora`, `domador`, `amaldicoado` e `herdeiro`. Cada valor é o ID real do placar.
4. Use Node 24, JDK 17, Gradle 8.11.1 e SDK Android 36. Configure `ANDROID_HOME`, um `VERSION_CODE` novo, `PLAY_CONFIG` apontando ao JSON e os caminhos absolutos `UPLOAD_STORE` e `UPLOAD_PASSWORD` da assinatura existente, alias upload. Na raiz execute `npm ci` e `bash android/play/build.sh`. O AAB assinado fica em `android/play/build/outputs/bundle/release/`. O script gera a Activity com a ponte antes de carregar o jogo. A build manual anterior permanece independente.
5. Valide internamente login cancelado, recusa, troca de conta, perfil privado, placar vazio, duas categorias por partida, morte após reviver, saída no intervalo, retomada offline, virada de período, GameSir e Voltar. Confira nome, tempo e classificação no Console. Revise privacidade e segurança dos dados do SDK antes da produção.

## Dados e limites

A consulta automática autentica o perfil. A participação é opcional em Configurações → Salão das Lendas → Play Games. Só novas partidas com participação ativa enviam marcas. A ponte aceita o documento local principal e resolve IDs internamente. O cliente valida a consistência da marca, sem verificação independente no servidor.

A fila local guarda até 64 destinos com identificação da tentativa, perfil, herói, modalidade, tempo e ciclos. Ao fechar um ciclo ou terminar a partida, os destinos geral e individual são consolidados pelo melhor valor do dia e confirmados separadamente. O envio usa espera progressiva e expira na virada diária, sem garantia de crédito retroativo. Desativar cancela pendências locais do perfil. Envios já iniciados podem terminar. O save não é vinculado à conta.

Para desativar a integração, distribua a build offline de `android/build.sh` com a mesma assinatura e código maior. Preserve as chaves locais. Mudanças que alterem a comparabilidade exigem novos placares e revisão da fila antes de reativar.
