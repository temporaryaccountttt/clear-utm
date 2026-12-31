# un-utm

Google Chrome 用の軽量な Manifest V3 拡張機能です。HTTP/HTTPS のページを開く際に、値を問わず `utm_source` を削除します。ChatGPT、Google、メールマガジン等、流入元を限定しません。

例:
- `https://example.com/?utm_source=chatgpt.com` → `https://example.com/`
- `https://example.com/?q=math&utm_source=google#top` → `https://example.com/?q=math#top`

## 導入

Chrome 91 以降の PC 版 Chrome を使用してください。

1. GitHub の Code → Download ZIP で取得し、解凍する。
2. Chrome のアドレスバーに `chrome://extensions/` と入力する。
3. デベロッパーモードを有効にする。
4. 「パッケージ化されていない拡張機能を読み込む」で、`manifest.json` があるフォルダを選択する。
5. `https://example.com/?utm_source=test&lang=ja#top` を開き、アドレスバーから `utm_source=test` だけが削除されることを確認する。

## 仕様

- `utm_source` の値は任意（空文字も含む）。キーの大文字・小文字を区別しない。
- `utm_medium`、`utm_campaign` など、他のクエリは削除しない。通常のクエリ値、順序、フラグメントを保持する。
- ネットワークを伴うメインフレームの GET リクエストのみを対象とし、POST、画像、API、iframe は変更しない。
- Chrome の declarativeNetRequest 静的ルールで、通信前のリダイレクトを指定する。拡張機能自体の JavaScript、外部サービスへの送信、閲覧データの収集・保存は不要。
- 対象を全ウェブサイトとするため HTTP/HTTPS のホスト権限が必要。
- 特殊な署名付き URL では変更が原因でアクセスできなくなる場合がある。その場合は拡張機能を一時的に無効にする。
- パーセントエンコードされたキー名（例: `%75tm_source`）やネットワークを伴わない History API による URL 変更は対象外。重複したキーはリダイレクトを繰り返して削除するため、極端に多い場合はブラウザの上限に達する可能性がある。
- この機能は Cookie、リファラーなど他の追跡手段までは防止しない。

## テスト

```sh
node tests/rules.test.cjs
```

36件の URL・リクエスト種別の回帰ケースを用意しています。テストは正規表現と置換の模擬実行であり、Chrome の RE2 エンジン・拡張機能の読み込み・実ネットワーク動作は別途実機で確認してください。

参考: [Chrome declarativeNetRequest API](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest)
