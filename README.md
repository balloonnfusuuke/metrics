# Waves Metrics

試合成績にポイントを付けて選手をランキングする評価計算ツール / A points-based player ranking calculator

**Live demo:** https://metrics-one-lake.vercel.app

![Screenshot](docs/screenshot.png)

---

## 日本語

### 何のためのツールか
和歌山ウェイブス向けに設計した、契約交渉などの場で選手の成績を一貫したルールで比較するためのツールです。

### できること
- 野手・投手の試合結果（本塁打・安打・打点・三振・失策／勝利・セーブ・奪三振・自責点・与四球など）を手入力
- 項目ごとのポイント（重み）を設定画面で自由に変更
- 合計ポイントによる投手・野手別ランキングと、偏差値による比較表示
- CSV出力。ルールと選手データはブラウザの localStorage に保存

### 注意点
- 和歌山ウェイブスを想定して作ったものであり、球団で実運用されたことを示すものではありません。
- 初期のポイント配分はサンプル値です。

**技術スタック:** React 19 / TypeScript / Vite 6（ホスティング: Vercel）

### ローカルで動かす
```bash
npm install
npm run dev
```

---

## English

### Purpose
Designed around the Wakayama Waves to compare players' results under a consistent, configurable rule set (e.g. for contract discussions).

### Features
- Manually enter batter and pitcher results (HR, hits, RBI, strikeouts, errors / wins, saves, Ks, earned runs, walks, etc.)
- Freely configure the points (weights) for each item
- Rankings by total points for pitchers and position players, plus a standardized-score (deviation) view
- CSV export; rules and player data are saved in browser localStorage

### Notes
- Built for the Wakayama Waves; this does not imply the team used it in production.
- The default point values are samples.

**Tech stack:** React 19, TypeScript, Vite 6 (hosted on Vercel)

### Run locally
```bash
npm install
npm run dev
```
