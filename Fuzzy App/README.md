# Fuzzy App

Project da duoc tach thanh 2 phan rieng:

- `frontend/`: React + TypeScript + Vite.
- `backend/`: Node.js HTTP API.

## Chay development

Mo 2 terminal rieng:

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

Frontend chay bang Vite. Backend mac dinh chay tai:

```text
http://localhost:4000
```

Trong development, frontend co the goi API bang duong dan `/api/...` vi Vite da proxy sang backend.

## API hien co

```text
GET /api/health
GET /api/products
GET /api/categories
```

## Build frontend

```bash
npm run build
```
