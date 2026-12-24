# Christmas Wonderland

Uma vila natalina interativa em 3D, feita com React, TypeScript, Vite, Three.js e React Three Fiber. A cena usa geometria procedural e funciona sem servidor de aplicação, banco de dados ou serviços externos.

## Executar

Requer Node.js 20.19+ ou 22.12+.

```sh
npm install
npm run dev
```

Abra o endereço local informado pelo Vite. Para gerar e conferir a versão estática:

```sh
npm run build
npm run preview
```

Publique o conteúdo de `dist/` em uma hospedagem estática na raiz do domínio.

## Publicar na Cloudflare Workers

Conecte `pedrorodriguesdev/Natal_N` aos Workers Builds da Cloudflare. Use `main` como branch de produção, `npm run build` como comando de compilação e `npx wrangler deploy` como comando de deploy. O arquivo `wrangler.jsonc` publica `dist/` como assets estáticos e direciona rotas sem arquivo correspondente para a aplicação.

## Explorar

Arraste para girar a câmera, use a roda do mouse ou pinça para aproximar e selecione os objetos da vila. As setas e WASD deslocam a visão. O mapa oferece acesso direto a todos os lugares e funciona também por teclado. Se o navegador não oferecer WebGL, a vila continua acessível em um mapa ilustrado. O progresso e os enfeites ficam no armazenamento local do navegador.

## Personalizar

Edite `src/config.ts` para alterar a mensagem final, os diálogos, as cores e os textos de descoberta. Nomes, perfis, fotos e mensagens da vila ficam em `src/data/holiday.ts`. A cena está em `src/Scene.tsx`, a interface em `src/main.tsx` e os estilos responsivos em `src/style.css`.

## Verificação

`npm run build` verifica os tipos e gera a distribuição. Em Windows com Chrome instalado, execute `node scripts/browser-check.mjs` após a compilação para testar os fluxos no navegador. A variável `CHROME_PATH` permite indicar outro executável do Chrome. O teste salva capturas em `work/`.
