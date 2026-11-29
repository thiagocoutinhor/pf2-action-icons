# TODO — correções da auditoria

Checklist das alterações levantadas na review. Marque cada item ao concluir.
Ordem: Must fix → Should fix → Nice to have.

## Must fix

- [x] **1. Escapar e normalizar os valores das configurações no RegExp** — `src/main.ts:25-33`, `src/settings.ts:48-51`
  - [x] Aplicar `value.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')` antes de interpolar no `new RegExp`.
  - [x] Remover a flag `g` (não é usada com `.match`).
  - [x] Conferir que `(`, `.`, `1|r` e `"2 "` não quebram nem casam errado.

- [x] **2. Evitar gravação e reconfiguração a cada tecla nas configurações** — `src/settings.ts:48,64,80,96,112` → `src/main.ts:57-65`
  - [x] Adicionar debounce (~500 ms) em `saveSettings` ou salvar no blur.
  - [x] Garantir uma única chamada de `updateOptions()` por valor final.
  - [ ] Testar digitação rápida e recarregar o plugin para confirmar o valor persistido. *(manual, dentro do Obsidian)*

## Should fix

- [x] **3. Só reconstruir decorações do live preview quando necessário** — `src/live-preview.ts:37-39`
  - [x] Retornar cedo se `!update.docChanged && !update.viewportChanged && !update.selectionSet`.
  - [x] Manter o `DecorationSet` anterior nesse caso.

- [x] **4. Implementar `eq()` no widget** — `src/live-preview.ts:15-27`
  - [x] Adicionar `eq(other) { return other.actionText === this.actionText }`.

- [x] **5. CI: build em PR e release com assets garantidos** — `.github/workflows/release-please.yaml:17-51`
  - [x] Adicionar job de build em `pull_request` e push (`npm ci && npm run build`) — workflow novo `.github/workflows/build.yaml`.
  - [x] Trocar `npm install` por `npm ci` no `package-build`.
  - [x] Atualizar `release-please-action@v3` para `v4` (`googleapis/release-please-action@v4`).

- [x] **6. Corrigir metadados de versão** — `versions.json:1-4`, `package.json:9`, `version-bump.mjs`
  - [x] Preencher 1.0.0–1.1.5 (todos `0.15.0`) em `versions.json`.
  - [x] Rodar `node version-bump.mjs` no fluxo de release **ou** remover o script morto e manter o arquivo à mão. → script removido; o build no CI falha se `versions.json` não tiver a versão atual.

- [x] **7. Testar a lógica de matching compartilhada** — `src/main.ts:25-33`, `src/live-preview.ts:51-75`
  - [x] Extrair `buildActionReplacements(settings)` puro (em `src/constants.ts`).
  - [x] Adicionar um `node --test` com 3 asserts (caracteres de regex, espaço no fim, `pf2:2` vs `pf2:20`).
  - [x] Empacotar com o esbuild já instalado (sem dependência nova) — script `npm test`.

## Nice to have

- [x] **8. Ancorar padrões do `.gitignore`** — `.gitignore:14`
  - [x] Trocar `styles.css` por `/styles.css` e `main.js` por `/main.js`.

- [x] **9. Unificar os cinco blocos de configuração** — `src/settings.ts:38-117`
  - [x] Criar tabela e um loop.
  - [x] Confirmar que os cinco campos continuam funcionando. *(manual, no Obsidian)*

- [x] **10. Não substituir código em blocos cercados** — `src/main.ts:69`
  - [x] Pular quando `codeBlock.closest('pre')` existir.

- [x] **11. Nome acessível nos ícones** — `src/main.ts:101`, `src/live-preview.ts:20-24`
  - [x] Adicionar label por ação na tabela de replacements.
  - [x] Definir `aria-label` no span (reading view e live preview).

- [x] **12. Remover código morto e logs de debug** — `src/settings.ts:3`, `src/main.ts:50`, `esbuild.config.mjs:18,49`
  - [x] Remover `import { clear } from 'console'`.
  - [x] Remover `console.log('Pathfinder 2E Actions loaded')`.
  - [x] Remover `console.log(dir)`.
  - [x] Remover `metafile: true`.

- [x] **13. Resolver lint e devDeps sem uso** — `package.json:17-18`, `.eslintrc`, `.eslintignore`
  - [x] Opção B: remover config, `@typescript-eslint/*`, `tslib` e `@types/node` (e `importHelpers` no tsconfig).

- [x] **14. Fixar origens de dependências frágeis** — `package.json:12,19`
  - [x] Fixar `obsidian` em `^1.2.8` em vez de `latest`.
  - [x] Usar `@codemirror/language` do npm (`^6.6.0`) no lugar do fork.
  - [x] Garantir `npm ci` no CI (item 5).

- [x] **15. Quebrar imports circulares** — `src/main.ts:7-9`, `src/settings.ts:2`, `src/live-preview.ts:1`
  - [x] Mover `ACTION_STRINGS`, `PF2_CLASS`, `TRIGGER_WORD` e tipos/defaults para `src/constants.ts`.

- [x] **16. Atualizar AGENTS.md** — `AGENTS.md:20,29`
  - [x] Corrigir a descrição do `src/styles.css` (arquivo de 3 KB, não "huge base64").
  - [x] Corrigir a afirmação de que `npm version` atualiza `versions.json`.

## Verificação final

- [x] `npm run build` passa.
- [x] Leitura e live preview funcionam com os valores padrão.
- [x] Configurações com caracteres especiais não quebram o plugin.
- [x] Release de teste gera `main.js`, `manifest.json` e `styles.css`.
