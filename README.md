# TeachFlow AI V15 雙模式 AI 評核模擬平台

## 功能
- 保留兩種模式：
  1. 學員自主練習
  2. 教師即時互動 QR Code 課程
- AI 即時對話互動：
  - OSCE
  - DOPS
  - CbD
  - Mini-CEX
  - ad-hoc EPA
  - AI病人對話
- AI 自動評分與 EPA/ILP 回饋
- 案例庫依 14 大主題分類
- 作答與對話紀錄供教師查看

## GitHub 結構
package.json
vercel.json
api/
public/
README.md

## Environment Variables
OPENAI_API_KEY
OPENAI_MODEL=gpt-4.1-mini

KV_REST_API_URL
KV_REST_API_TOKEN

或：

UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN

## 部署後檢查
打開 /api/debug，需看到 using: Upstash Redis。
