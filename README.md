# Campus Connect CMS

A full-stack CMS for colleges to create campaigns, manage email templates, build landing pages, and track clicks, conversions, and campaign performance.

## Tech Stack

- React + Vite
- Node.js + Express
- MongoDB + Mongoose

## Run The Project

1. Install dependencies:

   ```bash
   npm.cmd install
   ```

2. Start frontend and backend together:

   ```bash
   npm.cmd run dev
   ```

3. Open the frontend URL printed by Vite. Usually:

   ```text
   http://localhost:5173
   ```

   If Vite says port `5173` is already in use, open the port it prints, usually:

   ```text
   http://localhost:5174
   ```

The backend API runs on:

```text
http://localhost:5001/api
```

Health check:

```text
http://localhost:5001/api/health
```

The frontend is configured in `client/.env` to call:

```bash
VITE_API_URL=http://localhost:5001/api
```

## Important

MongoDB is optional for local testing. If MongoDB is not running, the API will still start and use in-memory demo data.

To use MongoDB persistence:

1. Start MongoDB locally.
2. Confirm `server/.env` contains:

   ```bash
   MONGODB_URI=mongodb://localhost:27017/campus-connect-cms
   PORT=5001
   CLIENT_ORIGIN=http://localhost:5173
   ```

3. Seed demo data:

   ```bash
   npm.cmd run seed
   ```

4. Restart the app:

   ```bash
   npm.cmd run dev
   ```

## Separate Terminals

Backend:

```bash
npm.cmd run dev:server
```

Frontend:

```bash
npm.cmd run dev:client
```

## Production Preview

```bash
npm.cmd run build
npm.cmd run preview --workspace client -- --host 0.0.0.0
```

Preview URL:

```text
http://localhost:4173
```
