# un-utm

<img src="icons/icon-128.png" width="96" height="96" alt="un-utm icon">

URL の `utm_source` を取り除く Chrome 拡張機能。

```text
https://example.com/?utm_source=google&q=math
→ https://example.com/?q=math
```

## インストール

Chrome 91 以降。リポジトリを解凍し、`chrome://extensions/` でデベロッパーモードを有効にして「パッケージ化されていない拡張機能を読み込む」から選択する。

## 仕様

- HTTP/HTTPS のページ遷移（GET）のみ対象。
- 値と大文字・小文字を問わず `utm_source` を削除。他のパラメータは変更しない。
- 外部へのデータ送信・履歴保存なし。
- エンコードされたキー名、ネットワーク通信を伴わない遷移は対象外。署名付き URL では必要に応じて無効化する。

## テスト

```sh
node tests/rules.test.cjs
```

URL ルールの模擬テスト。Chrome 実機での検証は別途必要。

## ライセンス

[MIT](LICENSE)
