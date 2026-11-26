# PulseKOL — KOL / KOC Campaign Operations Hub

PR agency 用嘅多 client KOL / KOC 推廣管理平台。追蹤每位 creator 由「第一次 outreach（Step 3）」到「收貨同派 promo code（Step 11）」嘅完整 11-step 流程。

呢個 repo 由原本嘅單一 HTML 檔（`legacy/kol_campaign_management_dashboard.html`，2,007 行）重組成 Next.js 全棧專案，**功能流程 100% 保留**，但為咗駁第三方 API（Meta / TikTok / YouTube）而重整咗架構。

---

## 快速開始

### 環境要求

- Node.js **20.9+**（本機用 nvm 裝咗 v24.19.0）
- npm 10+

⚠️ 本機嘅 `node` / `npm` 唔在預設 PATH，要自己 export：

```bash
export PATH="$HOME/.nvm/versions/node/v24.19.0/bin:$PATH"
```

### 安裝同啟動

```bash
cd Influencer-LO
npm install
npm run dev          # http://localhost:3000
```

其他指令：

| 指令 | 用途 |
|---|---|
| `npm run dev` | 開發伺服器（Turbopack，支援 HMR） |
| `npm run build` | 生產 build |
| `npm run start` | 跑 production build |
| `npm run lint` | ESLint |

---

## 架構

```
Influencer-LO/
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── layout.tsx             # 根 layout（Inter 字體、metadata）
│   │   ├── globals.css            # Tailwind v4 入口 + design token
│   │   ├── page.tsx               # Dashboard 入口頁
│   │   └── api/                   # Route Handlers（server side）
│   │       ├── health/route.ts
│   │       └── channels/
│   │           ├── status/route.ts
│   │           └── [key]/
│   │               ├── auth/start/route.ts
│   │               ├── auth/callback/route.ts
│   │               └── webhook/route.ts
│   │
│   ├── shared/types.ts            # 跨前後端共用嘅 domain type
│   ├── domain/                    # 純業務邏輯（isomorphic，無 React）
│   │   ├── step-meta.ts           # 11-step 定義、stage 分組、tab 清單
│   │   ├── templates.ts           # DM 訊息模板、表單選項
│   │   ├── selectors.ts           # 篩選 / KPI 計數 / quote fallback
│   │   └── ids.ts                 # ID 生成（防撞號）
│   │
│   ├── channels/                  # 平台 adapter 層 ⭐
│   │   ├── types.ts               # ChannelAdapter interface（契約）
│   │   ├── registry.ts            # adapter registry
│   │   ├── meta.ts                # Meta Graph API（IG DM & FB Messenger）
│   │   ├── tiktok.ts              # stub
│   │   └── youtube.ts             # stub
│   │
│   ├── server/                    # 純 server 邏輯
│   │   ├── meta-signature.ts      # Meta webhook HMAC-SHA256 驗證
│   │   └── store.ts               # Repository 介面 + in-memory 實作
│   │
│   ├── data/seed.ts               # 種子資料（由 legacy 逐字搬過嚟）
│   ├── state/                     # UI 狀態
│   │   ├── dashboard-reducer.ts   # 唯一 state transition 來源
│   │   └── dashboard-provider.tsx # Context provider
│   │
│   ├── components/
│   │   ├── layout/                # AppShell / Sidebar / Topbar
│   │   ├── dashboard/             # CampaignSwitcher / KpiCards / PipelineTable
│   │   ├── modals/                # 5 個 modal
│   │   ├── drawer/                # IG DM Console drawer
│   │   └── ui/                    # ModalShell / Toaster
│   │
│   └── lib/                       # cn / normalizeUrl / clipboard 等工具
│
├── legacy/                        # 原始單檔 HTML（參考用）
└── AGENTS.md
```

### 分層原則

| 層 | 規則 |
|---|---|
| `shared/` + `domain/` | **純函數**，isomorphic，唔可以 import React 或 Node 專用模組 |
| `channels/` | 每個外部平台一個 adapter，UI 唔准直接 call 平台 API |
| `server/` | 只喺 server 執行（`import 'server-only'`），secret 只可以留喺呢層 |
| `state/` | 全部 state transition 收喺 reducer，component 只 dispatch |
| `components/` | 只 render + dispatch，唔准自己改 state |

---

## Channel Adapter — 加新平台點做

UI 層只認識 `CreatorProfile` / `DirectMessage` / `InboundMessage` 呢啲平台無關嘅形狀。加新平台**唔使改任何 UI**：

**1. 寫一個新 adapter**（例如 `src/channels/reddit.ts`）

```ts
import type { ChannelAdapter } from './types';

export const redditAdapter: ChannelAdapter = {
  key: 'reddit',
  label: 'Reddit',
  capabilities: {
    sendDm: false,
    fetchProfile: false,
    receiveWebhook: false,
    templates: false,
    messagingWindow: false,
  },
  startOAuth: ({ redirectUri, state }) => ({ authorizeUrl: redirectUri, state }),
  handleCallback: () => { throw new Error('not implemented'); },
  sendDm: async () => { throw new Error('not implemented'); },
  fetchProfile: async () => { throw new Error('not implemented'); },
  verifyWebhook: () => false,
  parseWebhook: () => [],
  getStatus: () => ({
    key: 'reddit',
    label: 'Reddit',
    connected: false,
    accountId: null,
    scopes: [],
    detail: 'Not configured — Reddit adapter is a stub',
  }),
};
```

**2. 註冊入 `src/channels/registry.ts`**（`listAdapters()` 加返入去）

**3. 完事。** `GET /api/channels/status` 會自動多返一個 channel，sidebar 嘅狀態燈亦會跟住更新。

---

## 環境變數

喺 repo 根目錄開 `.env.local`（已被 `.gitignore` 忽略，**唔好 commit**）：

```bash
# Meta Graph API（IG DM & FB Messenger）
META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret
META_PAGE_ACCESS_TOKEN=your_page_access_token
META_IG_ACCOUNT_ID=your_instagram_business_account_id
```

| 變數 | 用途 |
|---|---|
| `META_APP_ID` | 砌 OAuth authorize URL |
| `META_APP_SECRET` | **驗 webhook 簽名**（HMAC-SHA256）同 OAuth code exchange |
| `META_PAGE_ACCESS_TOKEN` | 實際 send DM 用嘅 token，**只喺 server 讀取** |
| `META_IG_ACCOUNT_ID` | IG Professional account ID |

> 🔐 舊版 HTML 有一個 access token 硬編碼喺 source 裡面（`metaPageToken` input），已經移除並搬到環境變數。`GET /api/channels/status` **永遠唔會**回傳 token 值或者任何 secret。
>
> 呢個 repo 暫時未有 `.env.example`，因為 `.gitignore` 有 `.env*` 規則。要加嘅話記得同步改 `.gitignore` 加 `!.env.example`。

---

## API Routes

| Method | Path | 用途 |
|---|---|---|
| `GET` | `/api/health` | 健康檢查 |
| `GET` | `/api/channels/status` | 各 channel 連線狀態（無 secret） |
| `GET` | `/api/channels/{key}/auth/start` | 產生 OAuth authorize URL + state |
| `GET` | `/api/channels/{key}/auth/callback` | 交換 authorization code（唔回傳 token） |
| `POST` | `/api/channels/{key}/webhook` | 收 webhook，驗簽名後 parse |

Webhook 驗證係**真實實作**（`src/server/meta-signature.ts`）：
用 `crypto.timingSafeEqual` 比對 `x-hub-signature-256` 同 `HMAC-SHA256(appSecret, rawBody)`，
並且用 `await request.text()` 攞 raw body（唔可以用 `request.json()`，會改變 bytes）。

---

## 11-Step Workflow

| Step | 狀態 | 分組 |
|---|---|---|
| 3 | 1st Outreach Sent | OUTREACH |
| 4 | Waiting 1st Reply | OUTREACH |
| 5 | Ask Quote / Barter | OUTREACH |
| 6 | In Campaign List | CLIENT_REVIEW |
| 7 | Sent to Client | CLIENT_REVIEW |
| 8 | Client Confirmed | CLIENT_REVIEW |
| 9 | Confirmed w/ KOL | CLIENT_REVIEW |
| 10 | Delivery / Pick-up | LOGISTICS |
| 11 | Brief & Promo Code | POST_PICKUP |

Step 定義喺 `src/domain/step-meta.ts`，改 workflow 只需要改呢個檔。

---

## 由 legacy 搬過嚟時修正咗嘅 bug

| # | 問題 | 修法 |
|---|---|---|
| 1 | `renderPipelineTable` 喺 legacy 重複定義兩次，後者覆蓋前者，**Channel 下拉篩選完全無效** | 單一實作（`src/domain/selectors.ts` 的 `filterPipeline`），stage / platform / search 三個 filter 一齊生效 |
| 2 | 第一個 `renderPipelineTable` 尾部有 `el.className`，但 `el` 未定義 → 一旦生效即刻 ReferenceError | 隨住重複定義一齊移除 |
| 3 | ID 用 `'KOL-' + (10 + kolPipeline.length + 1)` 生成，有撞號風險 | `src/domain/ids.ts` 由現有最大 suffix + 1 推導，保證唯一 |
| 4 | Meta access token 硬編碼喺 HTML source | 搬到環境變數，UI 只顯示遮罩同連線狀態 |

另外重組時順手處理咗（唔算功能改動）：modal 由 `hidden`/`flex` class 切換改成 state 驅動、search 由讀 DOM 改成 controlled input、KPI 計數同 table filter 解耦（KPI 永遠係 client scope，唔會因為篩選而跳數）。

---

## 已知限制（有意保留，唔算 bug）

- **冇 persistence**：資料只喺記憶體，refresh 頁面就冇晒。`src/server/store.ts` 已經預留 Repository 介面，之後換真 DB 唔使改 UI。
- **冇 auth / multi-tenant**：而家所有 client 睇到晒。PR agency 多 tenant 隔離要之後加。
- **sendDm / fetchProfile 係 stub**：會 throw「not implemented」。`meta.ts` 個 stub 嘅 error message 有寫低 Meta 嘅 **24 小時 messaging window** 限制（KOL 回覆之後 24 小時內先可以主動 send，過咗要用 approved template message）同相應設計方向。
- **冇 URL routing**：成個 dashboard 係單一頁，sidebar filter 用 state 而唔係 URL。

---

## 相關文件

- `legacy/kol_campaign_management_dashboard.html` — 原始版本，功能行為嘅參考基準
- `AGENTS.md` — Next.js 16 嘅 agent 規則（`next dev` 會自動維護）
