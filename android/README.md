# Tiny Relics para Android

O jogo roda offline na WebView do sistema com os assets do modo Vite android. A origem local HTTPS é fixa para manter o save. Use uma WebView atualizada. O Android cuida da tela cheia. O botão Voltar aciona a navegação do jogo e minimiza o app na abertura. A versão web conserva os perfis de teste.

## Gerar

Use Linux com JDK 21, Node 24, zip, unzip, Android SDK Platform 36 e Build Tools 36.0.0. Defina ANDROID_HOME e BUNDLETOOL (caminho absoluto do bundletool-all-1.18.2.jar). Guarde fora do repositório o PKCS12 com alias upload e a senha em arquivo de uma linha. Use caminhos absolutos.

```sh
npm ci
export UPLOAD_STORE="$HOME/.keys/Tiny-Relics-Upload.p12"
export UPLOAD_PASSWORD="$HOME/.keys/Tiny-Relics-Senha.txt"
VERSION_CODE=1 bash android/build.sh
```

Atualize a versão em package.json e incremente VERSION_CODE a cada envio ao Play Console. A pasta android/out é recriada em cada execução. O script testa o jogo, compila os dois pacotes e confere as assinaturas e os arquivos internos.

- Tiny-Relics-*.aab é o bundle para Google Play, com.lochesystem.tinyrelics. Use o Play App Signing com chave de assinatura gerada pelo Google e mantenha a chave de upload privada.
- Tiny-Relics-*-Teste.apk instala com.lochesystem.tinyrelics.test. O progresso fica separado da loja e do navegador.
- store.apk é intermediário para verificar o bundle localmente. Use o teste interno do Google Play para conferir a instalação assinada pela loja.

Antes de lançar, valide a abertura offline, áudio, retorno do segundo plano, rotação, controle e persistência após fechar e reabrir em um aparelho Android.
