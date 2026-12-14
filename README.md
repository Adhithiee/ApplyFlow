# ApplyFlow — Job Application & Interview Pipeline Tracker

**ApplyFlow** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application designed to help job seekers organize, track, and analyze their job applications and interview pipelines in one centralized workspace.

Instead of juggling scattered spreadsheets, calendar invites, and browser bookmarks, ApplyFlow provides a structured pipeline board, follow-up reminders, interview round tracking, and real-time conversion analytics.

---

## Features & Functionality

- **Pipeline Dashboard (Board & Table Views):**
  - Track applications across clear lifecycle stages: `Wishlist`, `Applied`, `Interview`, `Offer`, `Rejected`, and `Withdrawn`.
  - Switch seamlessly between a Kanban-style stage board and a compact sortable table view.
- **Live Pipeline Metrics:**
  - Aggregated KPI cards powered by MongoDB aggregation pipelines: total active applications, interview conversion count, pending offers, and follow-ups due.
- **Search, Filter & Sort:**
  - Search by company, job title, location, or notes.
  - Filter by stage, priority (`Low`, `Medium`, `High`), work mode (`Remote`, `Hybrid`, `Onsite`), and upcoming/overdue follow-ups.
  - Sort by newest, oldest, follow-up date, or company name.
- **Interview Round Tracking:**
  - Log multiple interview rounds per application (round name, scheduled date/time, format, interviewer, outcome, and post-interview feedback).
- **Status History & Follow-up Management:**
  - Automatically records stage transitions with timestamps (`statusHistory`) and highlights overdue or upcoming follow-up dates.
- **Validation & Resilient Error Handling:**
  - Client-side form validation paired with strict server-side schema validation (Zod + Mongoose) and consistent JSON error responses.

---

## Technologies Used

| Layer | Technologies |
| --- | --- |
| **Frontend** | React.js (Vite), React Router, CSS Modules / Tailwind CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose ODM |
| **Validation & Testing** | Zod, Jest / Supertest, `mongodb-memory-server` (for isolated API tests) |
| **Tooling** | ESLint, Prettier, Nodemon, Git & GitHub |

---

## Application Architecture

ApplyFlow follows a clean **decoupled client–server architecture** with a layered backend (`routes → validators → controllers → services → models`):

```text
Frigga Proj/
├── client/                     # React.js frontend (Vite)
│   ├── public/                 # Static assets
│   └── src/
│       ├── components/         # Reusable UI components (Board, Table, Modals, Badges)
│       ├── hooks/              # Custom React hooks (useApplications, useToast)
│       ├── pages/              # Top-level views (Dashboard, ApplicationDetail)
│       ├── services/           # Centralized API client (fetch/axios wrapper)
│       ├── styles/             # Global styles and theme variables
│       └── utils/              # Date formatting, status config, validation helpers
├── server/                     # Node.js + Express.js backend
│   ├── src/
│   │   ├── config/             # Environment & MongoDB connection setup
│   │   ├── controllers/        # HTTP request/response orchestration
│   │   ├── middleware/         # Error handler, 404 handler, ObjectId & Zod validators
│   │   ├── models/             # Mongoose schemas & indexes (Application + Interview subdocs)
│   │   ├── routes/             # REST API route definitions (/api/health, /api/applications)
│   │   ├── services/           # Business logic & MongoDB aggregation queries
│   │   ├── utils/              # Custom AppError & async helpers
│   │   └── validators/         # Zod request validation schemas
│   └── tests/                  # API & database integration tests
├── docs/
│   └── screenshots/            # UI screenshots and demo media
└── README.md
```

### Core REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check API server and MongoDB connection status |
| `GET` | `/api/applications/stats` | Aggregated pipeline counts, conversion stats, and due follow-ups |
| `GET` | `/api/applications` | List applications with search, filters, sorting, and pagination |
| `POST` | `/api/applications` | Create a new job application |
| `GET` | `/api/applications/:id` | Retrieve full details for a single application |
| `PATCH` | `/api/applications/:id` | Update application fields or transition pipeline stage |
| `DELETE` | `/api/applications/:id` | Delete an application |
| `POST` | `/api/applications/:id/interviews` | Add an interview round to an application |
| `PATCH` | `/api/applications/:id/interviews/:interviewId` | Update an interview round's outcome or notes |
| `DELETE` | `/api/applications/:id/interviews/:interviewId` | Remove an interview round |

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local MongoDB Community Server or a MongoDB Atlas connection string)
- **Git**

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/applyflow.git
cd applyflow
```

### 2. Configure Backend Environment
Create a `.env` file inside `server/` (based on `server/.env.example`):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/applyflow
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 3. Install Dependencies
Install dependencies for both the backend and frontend:
```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

---

## Instructions to Run the Application

### Development Mode
Run the backend and frontend in two separate terminals:

**Terminal 1 — Start Backend API (`server/`):**
```bash
cd server
# Option A: Using your MongoDB instance configured in server/.env
npm run seed   # Optional: load 5 sample applications
npm run dev

# Option B: Quick demo mode using an automatic in-memory MongoDB with sample data
npm run dev:demo
```
The API server will run at `http://localhost:5000`.

**Terminal 2 — Start React Frontend (`client/`):**
```bash
cd client
npm run dev
```
Open `http://localhost:5173` in your browser to use ApplyFlow.

### Running Backend Tests
```bash
cd server
npm test
```

---

## Screenshots & Demonstration

> *Screenshots and a short walkthrough GIF will be added here under `docs/screenshots/` once implementation and UI verification are complete.*

- **Pipeline Dashboard (Board View):** `docs/screenshots/dashboard-board.png` *(pending)*
- **Application Detail & Interview Rounds:** `docs/screenshots/application-detail.png` *(pending)*
- **Create / Edit Application Modal:** `docs/screenshots/application-modal.png` *(pending)*

---

## Known Limitations

- **Single-Workspace Scope:** Authentication/multi-user accounts are intentionally omitted in v1 so reviewers can test all workflows immediately without signup friction.
- **No Automated Email/Calendar Sync:** Follow-up reminders and interview schedules are tracked in-app rather than synced with external Google Calendar or email providers.
- **No File Resume Hosting:** Job links and notes are stored in MongoDB, while resume PDF binary storage is outside the v1 scope.

---

## AI Development Experience (Code0)

During the planning and development of **ApplyFlow**, I used **Code0** as an AI engineering partner to accelerate architecture design, boilerplate structuring, validation, and testing while retaining full control over code quality and business logic.

### 3–5 Specific Tasks Where Code0 Was Used
1. **System Architecture & MongoDB Schema Design:** Used Code0 to evaluate trade-offs between normalized vs. embedded interview subdocuments, design Mongoose indexes (status, follow-up date, text search), and structure the layered `routes → controllers → services → models` backend layout.
2. **REST API Contract & Validation Design:** Collaborated with Code0 to define consistent REST endpoints, standardized error payloads, stage transition history tracking (`statusHistory`), and strict Zod + Mongoose validation rules (such as salary range bounds and URL validation).
3. **Frontend Component & State Architecture:** Used Code0 to map out the React page/component hierarchy, custom data-fetching hooks (`useApplications`), and UX edge cases (empty states, loading skeletons, inline form errors, and optimistic/refreshed stage updates).
4. **Testing & Debugging Strategy:** Leveraged Code0 to plan API integration test cases covering happy paths, invalid `ObjectId` handling (`400`), missing resources (`404`), and MongoDB aggregation accuracy, as well as to troubleshoot environment and edge-case bugs.
5. **Documentation & Developer Experience:** Used Code0 to draft the comprehensive implementation specification, directory structure, and setup/run documentation in this README.
