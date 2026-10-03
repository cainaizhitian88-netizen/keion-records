# AIへの指示

## 絶対に守るルール

- 勝手に git commit しないでください。
- 勝手に git push しないでください。
- 勝手にデプロイしないでください。
- .env ファイルは編集しないでください。
- 秘密情報やAPIキーをコードに直接書かないでください。
- 大きな変更をする前に、まず変更方針を説明してください。
- 実装後は、何を変更したのかを説明してください。
- 判断に迷う場合は、勝手に進めず質問してください。

## このプロジェクトの追加ルール

- 実装前に、作業に関係する `docs/` 内の文書を確認してください。
- 原本の `部室取り効率化.fig` を編集・削除しないでください。
- 実装後は、確認方法とテスト結果を初心者にも分かる言葉で説明してください。

## 参照するドキュメント

- プロダクト概要: `docs/product.md`
- MVP要件: `docs/requirements.md`
- 画面と導線: `docs/ui.md`
- データ設計: `docs/database.md`
- 全体構成と実装順序: `docs/architecture.md`
- データ操作API: `docs/api.md`
- 開発環境の接続手順: `docs/setup.md`
- コード整理ルール: `docs/coding-rules.md`

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
