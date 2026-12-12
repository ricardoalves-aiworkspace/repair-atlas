# Aplicativos de teste

Execute `npm ci && npm run build` na raiz. Cada aplicativo contém o mesmo HTML offline e guarda seus dados localmente. O site instalado e cada aplicativo têm históricos separados. Use **Meu histórico** para transferir as notas. Se a janela nativa não oferecer download, copie o texto JSON. Voz, downloads, impressão, AR/VR e WebRTC dependem do navegador incorporado.

## Android

Use Java 17 ou superior e o Android SDK 35 com Build Tools 35.0.0. Configure `ANDROID_HOME` e execute `bash native/android/build.sh`. O arquivo `dist/RepairAtlas-test.apk` usa uma chave de teste temporária diferente em cada compilação. Antes de trocar o APK exporte os resultados. O Android pode exigir desinstalar a cópia anterior por causa da assinatura. Para distribuição, use uma chave de lançamento própria e faça testes com Android System WebView atualizado.

## Windows x64

Com o SDK .NET 8, execute `dotnet publish native/windows -c Release --self-contained true -o dist/windows`. Mantenha a pasta inteira e abra `RepairAtlas.exe` em um computador com Microsoft Edge WebView2 Runtime. O executável de teste não tem assinatura de distribuidor.

## iOS 16+

Em um Mac com Xcode e XcodeGen, execute a partir da raiz

```sh
cp dist/repair-atlas.html native/ios/Atlas/index.html
cd native/ios
xcodegen generate
open RepairAtlas.xcodeproj
```

Escolha um simulador e rode o projeto. A instalação em um iPhone exige uma equipe de assinatura no Xcode. Este repositório contém o projeto SwiftUI e WKWebView, sem certificados ou publicação na loja.
