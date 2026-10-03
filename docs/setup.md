# Supabase接続手順

この手順は、画面プレビューを実データへ接続するときに利用する。Codexはプロジェクトのルールにより `.env` 系ファイルを編集しないため、接続情報の入力は利用者本人が行う。

## 1. Supabaseプロジェクトを用意する

Supabase Dashboardで新しいプロジェクトを作る。このリポジトリから自動作成・自動デプロイはしない。

## 2. データベースを作る

DashboardのSQL Editorを開き、`supabase/migrations/202610020001_initial_schema.sql` の内容を確認してから実行する。

このSQLは、テーブル、招待コード処理、匿名の曲一覧、複数のライブ日付、代表者・一般メンバーの権限（RLS）をまとめて作成する。既存データを削除する `DROP` や `TRUNCATE` は含まない。

この初期SQLを一度実行した後は内容を書き換えず、以降の変更は新しいマイグレーションとして追加する。

## 3. メール確認を設定する

AuthのSite URLをアプリのURLに設定する。開発中は、実際にブラウザで開くURLを登録する。

Confirm signupメールのリンクを次の形式へ変更する。

```text
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/bands
```

## 4. 接続情報を利用者本人が入力する

プロジェクト直下に `.env.local` を利用者本人が作り、DashboardのConnect画面にある値を設定する。Secret keyやservice role keyは、このアプリでは使わない。

```text
NEXT_PUBLIC_SUPABASE_URL=あなたのProject URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=あなたのPublishable key
```

値をチャットやソースコードへ貼り付けない。`.gitignore` は `.env*` を除外している。

## 5. パスワード再設定メールの送信を設定する

Supabaseの標準メール送信は開発確認用で、送信先と送信回数に制限がある。一般メンバーへ確認メールやパスワード再設定メールを送る前に、DashboardのAuthenticationにあるSMTP設定でCustom SMTPを有効にする。

試作中にGmailを使う場合は、Googleアカウントの2段階認証を有効にしてアプリパスワードを発行し、次の内容をSupabase Dashboardへ利用者本人が入力する。

```text
Host: smtp.gmail.com
Port: 465
Username: 送信に使うGmailアドレス
Password: Googleで発行したアプリパスワード
Sender email: 送信に使うGmailアドレス
```

通常のGoogleパスワードは使わない。Gmailアドレスやアプリパスワードをチャット、ソースコード、`.env.local`へ貼り付けない。本番公開時は独自ドメインを用意し、メール配信サービスのSMTPへ切り替える。

Custom SMTPを保存したら、AuthenticationのEmailsからReset passwordテンプレートを開き、本文を次の内容に変更する。メールの安全確認機能によって一度限りのリンクが先に使用されないよう、最初はアプリ内の確認画面だけを開く。

```html
<h2>パスワード再設定</h2>
<p>パスワードを再設定するリクエストを受け付けました。</p>
<p><a href="{{ .SiteURL }}/auth/recovery-confirm#token_hash={{ .TokenHash }}">パスワード再設定へ進む</a></p>
<p>心当たりがない場合は、このメールを無視してください。</p>
```

認証情報をサーバーのアクセス記録へ残さないため、`#token_hash=`の`#`を`?`へ変更しない。この方式は、メール送信時と異なるブラウザでリンクを開いた場合にも利用できる。

## 6. Spotify曲検索を設定する

Spotify for DevelopersにPremiumアカウントでログインし、Web APIを使うアプリを作成する。Dashboardで発行されたClient IDとClient Secretを、利用者本人が `.env.local` に追加する。

```text
SPOTIFY_CLIENT_ID=あなたのClient ID
SPOTIFY_CLIENT_SECRET=あなたのClient Secret
```

`NEXT_PUBLIC_` は付けない。Client Secretはチャットに送らず、画面やソースコードにも記載しない。一般利用者がSpotifyへログインする設定は不要。

## 7. 開発サーバーを再起動する

環境変数は起動時に読み込まれるため、入力後に開発サーバーを再起動する。画面上部の「プレビューモード」表示が消えれば接続済み。

## 確認する流れ

1. 登録したメールアドレスへパスワード再設定メールを送り、同じパソコンのブラウザでリンクを開く。確認画面の「パスワード再設定へ進む」を押してから、パスワードを変更する。
2. 代表者用と一般メンバー用に2アカウントを登録する。
3. 代表者がバンドを作り、表示された招待コードを控える。
4. 一般メンバーがコードで参加する。
5. 曲名・アーティスト名を入力し、Spotifyの候補から正しい曲を選び、保存後に「Spotifyで聴く」が表示されることを確認する。
6. 両者がやりたい曲を追加し、提案者名が表示されないことを確認する。
7. 代表者だけが「やる曲」の追加、メンバー削除、コード再発行、バンド削除を行えることを確認する。
8. 一般メンバーが退会でき、代表者には退会ボタンが出ないことを確認する。
