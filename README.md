# ResumeRizz — the honest job-match copilot

ResumeRizz compares a resume with a job description, explains the result, and suggests only skills that occur in that job description. It does **not** pretend to be an official ATS or invent experience, achievements, technologies, or metrics.

## What is implemented

- JWT registration/login, hashed passwords, and protected APIs
- Resume PDF upload (PDF only, 5 MB limit) or pasted text
- Structured resume extraction: contact details, skills, education, experience, projects, and certifications
- Saved resume versions and saved job descriptions
- Deterministic, explainable job matching with required/preferred skill gaps
- Job Match Score formula: skills 40%, keyword coverage 20%, experience 20%, education 10%, projects 10%
- Score breakdown, keyword status, skill-gap learning roadmap, saved analysis history
- Optional server-side OpenAI feedback. The browser never sees the API key; if AI fails, matching still works.
- Project-description helper that only uses the facts and technologies supplied by the user

## Architecture

```text
React (client) -> Express REST API -> MongoDB
                         |
                         +-> deterministic matching service (always available)
                         +-> optional AI service (server-side only)
```

The React client sends a resume and job description to Express. Express parses the PDF/text, calculates the transparent score, optionally requests feedback from an LLM, and stores a user-owned analysis in MongoDB. Every resume/job/history query is filtered by the JWT user id.

## Run it in VS Code (beginner friendly)

1. In VS Code, choose **File → Open Folder** and open `ResumeRizz`.
2. Open a terminal with **Terminal → New Terminal**. Run the backend commands:

```powershell
cd server
npm install
Copy-Item .env.example .env
notepad .env
npm run dev
```

3. In the `.env` file, fill in:

```env
MONGODB_URI=your-mongodb-atlas-connection-string
JWT_SECRET=a-long-random-secret-you-create
OPENAI_API_KEY=
CLIENT_URL=http://localhost:5173
```

`OPENAI_API_KEY` is optional. Leave it blank while learning: ResumeRizz will still perform real deterministic matching.

4. Open a **second** VS Code terminal and run:

```powershell
cd client
npm install
Set-Content .env "VITE_API_BASE_URL=http://localhost:5000"
npm run dev
```

5. Open the `http://localhost:5173` address printed by Vite. Create an account, paste a resume and job description, then select **Analyze Resume**.

## Useful API routes

| Purpose | Route |
| --- | --- |
| Register / login / current user | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Analyze / save / history | `POST /api/analyzer`, `POST /api/analyzer/save`, `GET /api/analyzer/history` |
| Resume versions | `GET, POST /api/resumes`, `PUT, DELETE /api/resumes/:id` |
| Saved jobs | `GET, POST /api/jobs`, `DELETE /api/jobs/:id` |
| Project wording helper | `POST /api/ai/project-improvement` |

## Interview talking points

- **Why Express?** It gives the browser a small REST API and keeps credentials, validation, parsing, and authorization on the server.
- **Why MongoDB/Mongoose?** A resume, its extracted sections, and analysis feedback are naturally nested documents; Mongoose provides schemas and user references.
- **How is the score trustworthy?** It is calculated locally from a published formula, not delegated to an LLM. AI is limited to optional feedback wording.
- **How are users protected?** Passwords use bcrypt; JWTs guard routes; database queries include the authenticated user id; uploads are restricted to small PDFs.
- **What happens if AI is down?** The deterministic matcher returns a useful analysis instead of failing the user.
