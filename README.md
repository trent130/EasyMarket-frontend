# EasyMarket frontend

Next.js frontend for the EasyMarket student marketplace.

## Contributor setup

Prerequisites: Node.js 18.18+ and Yarn 1.x.

From this directory:

```bash
cp .env.example .env.local
yarn install --frozen-lockfile
```

The default configuration expects the backend at `http://localhost:8000`. Set
`NEXT_PUBLIC_API_BASE_URL` and `NEXT_PUBLIC_WS_URL` in `.env.local` when using a
different backend address.

Start the development server with:

```bash
yarn dev
```

Then open `http://localhost:3000`.

## Verification

Run these checks before opening a pull request:

```bash
yarn type-check
yarn lint
yarn build
```

`yarn check-all` runs the type check and lint together.
