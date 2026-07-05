Here is the simplified, text-only version of your README with the AI references removed from the main description.

---

# Coastal Pulse

> **A coastal hazard reporting and emergency response platform that enables citizens to report hazards, analysts to verify incidents, and emergency officers to coordinate disaster response.**

Coastal Pulse is a full-stack disaster management platform designed to bridge the communication gap between citizens and emergency authorities during coastal hazards. By streamlining report submission, verification, and dispatch, the platform ensures rapid and organized disaster response.

---

## Core Features & Role Capabilities

The platform operates on role-based authentication using **JWT**, ensuring each user accesses a secure and specialized dashboard tailored to their responsibilities.

| Role | Key Features |
| --- | --- |
| **Citizen** | Secure registration/login, submit hazard reports with automatic GPS, upload evidence images, track reports, view verified community reports on an interactive map. |
| **Analyst** | Access all incoming reports, verify or reject submissions, assign severity levels (Low, Medium, High), view dashboard analytics and hazard trends. |
| **Officer** | Access verified reports only, dispatch emergency teams, utilize emergency deployment popups, integrate weather data, and monitor active incidents. |

---

## Interactive Map & Media

Built using **Leaflet.js**, the platform features a dynamic mapping system to visualize crises in real-time.

* **Live Hazard Markers:** Pinpoints exact locations of reported incidents.
* **Heatmap Visualization:** Highlights high-risk hazard zones.
* **Media Support:** Citizens can upload images as hazard evidence, securely stored and linked to corresponding reports on the backend.
* **Interactive Popups:** Displays hazard details directly on the map.

---

## Tech Stack

| Category | Technologies |
| --- | --- |
| **Frontend** | React, Vite, Tailwind CSS, React Router, React Leaflet, Lucide Icons |
| **Backend** | Node.js, Express.js, Multer (Media Uploads), JWT (Auth) |
| **Database** | PostgreSQL |

---

## Database Architecture

**Main Tables:** `Users` and `Reports`

**Reports Table Schema:**

* Event Type
* Description
* Latitude & Longitude
* Media File References
* Status & Severity
* Created Date

---

## System Workflow

1. **Submit:** A Citizen submits a geotagged hazard report with images.
2. **Store:** The report is saved to the PostgreSQL database.
3. **Review:** An Analyst reviews the incoming report for authenticity.
4. **Verify:** The Analyst assigns a severity level and verifies the incident.
5. **Monitor:** The verified report goes live on the Officer's dashboard.
6. **Dispatch:** The Officer dispatches emergency response teams to the location.

---

## Installation & Setup

Follow these steps to run Coastal Pulse locally on your machine.

### 1. Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/CoastalPulse.git
cd CoastalPulse

```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
npm run migrate
npm run dev

```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev

```

Open `http://localhost:5173` in your browser to view the application.

---

## Environment Variables

Create a `.env` file in the **backend** directory and configure the following variables:

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_super_secret_key
PORT=5000

```

## Project Structure

```text
coastal_pulse/
│
├── frontend/
│   ├── src/
│   ├── components/
│   ├── pages/
│   └── api/
│
├── backend/
│   ├── routes/
│   ├── middleware/
│   ├── uploads/
│   ├── migrations/
│   └── utils/
│
└── README.md

```

## Future Enhancements

* AI-powered hazard severity prediction and report summarization
* Real-time notifications, SMS, and Email alerts
* Resource allocation optimization
* Satellite imagery and advanced Weather API integration
* Dedicated mobile application with live officer tracking
* Multi-language support for diverse coastal communities

