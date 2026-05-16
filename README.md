# AI Resume Analyzer

A premium, production-grade AI Resume Analyzer web application.

## Tech Stack
- **Frontend**: React + Vite + TailwindCSS + Framer Motion
- **Backend**: Node.js + Express + Multer + PDF-Parse + Google Gemini AI
- **UI**: Modern Glassmorphism, Dark mode default, Mobile responsive.

## Features
1. Upload Resume PDF
2. Paste Job Description
3. AI Resume Match Score
4. Skills Gap Analysis
5. ATS Optimization Suggestions
6. Resume Strength Meter
7. Beautiful Dashboard UI

## How to Run Locally

### 1. Backend Setup
1. Navigate to the `backend` directory: `cd backend`
2. Install dependencies: `npm install`
3. Add your Gemini API Key: Edit the `.env` file and replace `your_gemini_api_key_here` with your actual Google Gemini API Key.
4. Start the backend server: `npm start` (or `node server.js`). Runs on `http://localhost:5000`.

### 2. Frontend Setup
1. Open a new terminal and navigate to the `frontend` directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the dev server: `npm run dev`
4. Open the application in your browser (usually `http://localhost:5173`).

## Deployment to Netlify

To deploy this application to Netlify:

### Frontend
1. Connect your repository to Netlify.
2. Set the Base directory to `frontend`.
3. Build command: `npm run build`.
4. Publish directory: `frontend/dist`.
5. Add a `_redirects` file in `frontend/public` with `/* /index.html 200` to support React Router (if needed).

### Backend
The backend is an Express application. You can deploy it to Render, Railway, or Heroku.
Once the backend is deployed, update the `axios.post` URL in `frontend/src/App.tsx` to point to your new backend URL instead of `http://localhost:5000`.

Alternatively, to run the Express backend on Netlify Functions, you can use the `serverless-http` package.
