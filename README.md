# Online Code Snippet Manager

Full-stack web application for saving, organizing, and sharing code snippets. Built with **React** (frontend), **Node.js + Express** (backend), and **MySQL** (database).

## Features

- **User authentication**: Register, login, logout with JWT; passwords hashed with bcrypt
- **Dashboard**: List all snippets with search by title, description, language, tag, or collection
- **Collections (Snipit-style)**: Group snippets into named lists; filter by collection or view all
- **Tags & favorites**: Add custom tags to snippets; star favorites and filter by tag or favorites
- **Snippet CRUD**: Create, read, update, delete (title, language, description, code, collection, tags, favorite)
- **Code editor**: Syntax highlighting via CodeMirror (JavaScript, Python, Java, C++)
- **Sharing**: Public shareable link per snippet (`/share/:id`) — anyone with the link can view
- **UI**: Responsive layout, dark/light theme, sidebar navigation

## Project Structure

```
Snippet-Manager/
├── frontend/                 # React (Vite) app
│   ├── src/
│   │   ├── api/              # API client
│   │   ├── components/       # Layout, CodeEditor
│   │   ├── context/          # Auth, Theme
│   │   ├── pages/            # Login, Register, Dashboard, Create/View/Edit/Share Snippet
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/                  # Express API
│   ├── config/               # DB connection
│   ├── middleware/           # JWT auth
│   ├── routes/               # auth, snippets
│   ├── server.js
│   └── package.json
├── database/
│   ├── schema.sql            # MySQL tables (users, collections, snippets)
│   └── migration_collections_tags.sql   # Run once if you already had the app (adds collections, tags, favorites)
└── README.md
```

## Prerequisites

- **Node.js** 18+
- **MySQL** 8 (local or cloud)
- **npm** or **yarn**

## Setup Instructions

### 1. Database (MySQL)

1. Create a database:
   ```sql
   CREATE DATABASE snippet_manager;
   ```

2. Run the schema:
   ```bash
   mysql -u your_user -p snippet_manager < database/schema.sql
   ```
   Or open `database/schema.sql` in your MySQL client and execute it.

   **If you already had the app running** with the old schema, run the migration instead to add collections, tags, and favorites:
   ```bash
   mysql -u your_user -p snippet_manager < database/migration_collections_tags.sql
   ```
   (If you get "Duplicate column" or "Duplicate key" errors, the migration was already applied.)

### 2. Backend

1. Go to the backend folder and install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

3. Edit `.env` with your values:
   ```
   PORT=5000
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=snippet_manager
   ```

4. Start the server:
   ```bash
   npm start
   ```
   For development with auto-reload: `npm run dev`

   API will be at `http://localhost:5000`.

### 3. Frontend

1. From the project root:
   ```bash
   cd frontend
   npm install
   ```

2. Start the dev server (uses Vite proxy to backend at `/api`):
   ```bash
   npm run dev
   ```

3. Open **http://localhost:3000** in your browser.

   For production build:
   ```bash
   npm run build
   ```
   Set `VITE_API_URL` to your backend URL before building (see Deployment).

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register (name, email, password) → token + user |
| POST | `/login` | Login (email, password) → token + user |
| GET | `/snippets` | List user's snippets (query: `search`, `language`, `collection_id`, `favorite`, `tag`) — **auth** |
| GET | `/snippets/:id` | Get one snippet — **auth** |
| GET | `/snippets/share/:id` | Get snippet by id (public, no auth) |
| POST | `/snippets` | Create snippet — **auth** |
| PUT | `/snippets/:id` | Update snippet — **auth** |
| DELETE | `/snippets/:id` | Delete snippet — **auth** |
| GET | `/collections` | List user's collections — **auth** |
| POST | `/collections` | Create collection — **auth** |
| PUT | `/collections/:id` | Update collection — **auth** |
| DELETE | `/collections/:id` | Delete collection — **auth** |

Auth: send header `Authorization: Bearer <token>`.

## Deployment

### Backend on Render

1. Create a **Web Service** on [Render](https://render.com); connect your repo.
2. Root directory: `backend` (or set build command to run from `backend`).
3. Build: `npm install`
4. Start: `npm start`
5. Add **Environment Variables**:
   - `PORT` (Render sets this automatically; you can leave it)
   - `JWT_SECRET` (strong random string)
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (e.g. from [PlanetScale](https://planetscale.com) or [Railway](https://railway.app) MySQL)

6. Use a **MySQL** instance (PlanetScale, Railway, or Render’s MySQL add-on) and run `database/schema.sql` there.

### Frontend on Vercel

1. In the repo, set the frontend root to `frontend` (or deploy from the `frontend` folder).
2. Add **Environment Variable**:
   - `VITE_API_URL` = your Render backend URL (e.g. `https://your-app.onrender.com`)
3. Build command: `npm run build`
4. Output directory: `dist`
5. Redeploy. The frontend will call the backend at `VITE_API_URL`.

### CORS

The backend uses `cors({ origin: true })`, so any origin can call it. For production you may restrict `origin` to your Vercel URL.

## Tech Stack Summary

- **Frontend**: HTML, CSS, JavaScript, React 18, React Router, CodeMirror 6 (syntax highlighting), Vite
- **Backend**: Node.js, Express.js, JWT (jsonwebtoken), bcryptjs, mysql2
- **Database**: MySQL (users + snippets tables as in `database/schema.sql`)

## License

MIT.
