# API Doctor

<p>
  <img src="https://skillicons.dev/icons?i=react,nextjs,ts,nodejs,postgres,prisma,github,vscode" alt="Tech stack: React, Next.js, TypeScript, Node.js, PostgreSQL, Prisma, GitHub, VS Code" />
</p>

<p>
  <img src="https://img.shields.io/badge/Mantine-339AF0?style=for-the-badge&logo=mantine&logoColor=white" alt="Mantine" />
  <img src="https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white" alt="Axios" />
  <img src="https://img.shields.io/badge/Google_Gemini-4A6CF7?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Google Gemini" />
</p>

A full-stack website monitor. Enter an address, and API Doctor visits the site, scores it out of 100, and uses AI to explain what is wrong and what to fix first.

I built API Doctor to learn how to work with things I don't control: other people's websites and an AI service. Both can be slow, broken or unavailable, and the app has to keep working anyway.

## Features

- **Diagnose any website:** does it open, speed, HTML size, HTTPS and compression
- **Score out of 100** from fixed rules, so the same measurements always give the same score
- **AI report** with a summary, probable causes (if something is wrong) and up to 3 fixes
- **Ask AI** which of your websites needs attention first
- **Dashboard** with a score, the response time, the uptime, the total checks and the last check time of each website
- **Check history:** every check is saved, and the uptime comes from all of them
- **PDF export** of every report
- **Private data:** each user only sees their own websites and reports
- **Works without the AI:** if it doesn't answer, the score and standard advice are still shown

## Technologies used

- **Next.js** (Pages Router): pages, API routes and server-side rendering
- **React**: frontend components, state and forms
- **TypeScript**: types for the whole project
- **Mantine**: UI components
- **PostgreSQL**: database
- **Prisma**: ORM, schema and migrations
- **Google Gemini**, through the `openai` package: AI reports
- **axios** and **request-filtering-agent**: visiting websites safely
- **JSON Web Tokens (jsonwebtoken)** in an HTTP-only cookie: login sessions
- **bcryptjs**: password hashing

## How a check works

```mermaid
flowchart LR
    A[Address] --> B[Visit the website]
    B --> C[Score it with 5 questions]
    C --> D[(Save to PostgreSQL)]
    D --> E[Dashboard]
    E --> F[Open the report]
    F --> G[AI explains the result]
    G --> D
```

1. The server cleans the address, so `example.com` becomes `https://example.com`.
2. It visits the website and stops waiting after 5 seconds.
3. Five yes/no questions give the score, and the check is saved.
4. When a report is opened for the first time, Gemini writes it as JSON and it is saved.
5. The next time, the saved report opens directly.

### The score

| Question | Points |
|---|---|
| Does the website work? | 20 |
| Does it answer within 2 seconds? | 20 |
| Does it use HTTPS? | 20 |
| Does it compress its files? | 20 |
| Is the HTML file 100 KB or smaller? | 20 |

| Status | Meaning |
|---|---|
| `UP` | Works and answers within 2 seconds |
| `SLOW` | Works, but needs more than 2 seconds |
| `DOWN` | No answer, or an error such as 404 or 500. The score is 0 and nothing else is measured. |

The AI never decides the score. It only explains it. Websites that block automatic checks (401, 403 or 429) are not saved, because we would only measure their block page.

## Security

- **SSRF protection:** users can enter any address, so the server refuses private ones such as `localhost` or `192.168.1.1`. The real IP address is checked on every connection, including after a redirect.
- **HTTP-only cookie:** page JavaScript can't read the login token.
- **Ownership checks:** someone else's report returns `404`, so its existence isn't revealed.
- **Hashed passwords:** only the bcrypt hash is stored.
- **Server-only API key:** the Gemini key never reaches the browser.

## Getting started

### Requirements

- Node.js 22.12 or newer
- PostgreSQL running locally
- A free Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### Setup

```bash
git clone https://github.com/<your-username>/api-doctor.git
cd api-doctor
npm install
```

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://postgres:<password>@localhost:5432/api_doctor?schema=public"
JWT_SECRET="<a long random string>"
ALLOW_LOCAL_URLS="true"

AI_API_KEY="<your Gemini API key>"
AI_BASE_URL="https://generativelanguage.googleapis.com/v1beta/openai/"
AI_MODEL="gemini-3.8-flash"
```

`ALLOW_LOCAL_URLS="true"` is only for development, because it switches the SSRF protection off so that the test websites work. **Leave it out in production.**

Create the database tables, generate the Prisma client and add the demo accounts:

```bash
npx prisma migrate dev
npx prisma generate
npx prisma db seed
```

Start the app:

```bash
npm run dev
```

Open http://localhost:3000 and create an account, or use the demo account `riya@api.com` with the password `Riya@12345`.

### If the AI doesn't answer

Free Gemini models are sometimes busy (`503`) or reach their limit (`429`). Wait a few minutes, or set `AI_MODEL` to another free model and restart the app.

### Test websites

The project has its own small websites for testing. They only exist during development.

| Address | What it does |
|---|---|
| `http://localhost:3000/api/mock/ok` | Fast and healthy |
| `http://localhost:3000/api/mock/slow` | Answers after 3 seconds |
| `http://localhost:3000/api/mock/error` | Answers with `503` |
| `http://localhost:3000/api/mock/compressed` | Sent with gzip compression |
| `http://localhost:3000/api/mock/blocked` | Blocks automatic checks |
| `http://localhost:3000/api/mock/hang` | Doesn't answer in time |
| `http://localhost:3000/api/mock/redirect` | Redirects to the healthy one |

## API

| Method | Route | Who can use it | Description |
|---|---|---|---|
| `GET` | `/api/health` | anyone | Server and database health check |
| `POST` | `/api/auth/register` | anyone | Create an account |
| `POST` | `/api/auth/login` | anyone | Log in and receive the auth cookie |
| `POST` | `/api/auth/logout` | anyone | Clear the auth cookie |
| `GET` | `/api/auth/me` | logged in | Current user |
| `POST` | `/api/monitors` | logged in | Check a website and save the result |
| `DELETE` | `/api/monitors/:id` | owner | Delete a website and its checks |
| `POST` | `/api/summary` | logged in | Ask the AI which website comes first |

The dashboard and the reports load their data on the server with `getServerSideProps`, so they don't need `GET` routes.

Errors from these routes use the same shape:

```json
{ "error": "Website not found" }
```

## Project structure

```
api-doctor/
├── components/        MonitorCard
├── lib/
│   ├── checkWebsite.ts    visit, score and SSRF protection
│   ├── ai.ts              prompts, AI reports and standard advice
│   ├── client.ts          requests from the browser
│   └── ...                auth, jwt, cookies, password, middleware, prisma, types
├── pages/
│   ├── api/
│   │   ├── auth/      register, login, logout, me
│   │   ├── monitors/  index, [id]
│   │   ├── mock/      [type]
│   │   ├── summary.ts
│   │   └── health.ts
│   ├── report/        [id]
│   ├── index.tsx      dashboard
│   └── login.tsx      login and register
├── prisma/            schema.prisma, seed.ts, migrations
└── styles/            globals.css
```

## What I learned

- Calling an AI from the server and asking for JSON
- Planning for failure: time limits, a fallback for the AI, and treating "the website is down" as a result, not a crash
- What SSRF is, and why checking only the text of an address isn't enough
- Loading page data on the server with `getServerSideProps`
- Modelling related tables (User → Monitors → Checks) with Prisma
- Writing one small middleware that checks the login for every private route
- Building a clean interface quickly with a component library
- Turning a normal page into a PDF with print CSS

## Possible improvements

- Automatic checks every hour
- An email when a website goes down
- Limiting how many checks a user can start
- Automated tests
