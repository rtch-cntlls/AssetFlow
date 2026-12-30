# AssetFlow — School Inventory Management System

AssetFlow is a web application for managing school property and equipment. It helps schools track inventory, manage asset assignments, monitor maintenance, manage suppliers, and record asset disposals.

## 📌 Project Information

| Detail | Description |
|---|---|
| Project Category | Full-Stack Web Application |
| Application | School Inventory Management System |
| Developed | August - November 2026 |
| Platform | Web Application |

## Features

- **Inventory Management** – Add, view, update, and manage school assets and equipment.
- **Asset Issuance** – Track assets assigned to staff, departments, and classrooms.
- **Supplier Management** – Manage supplier and vendor information.
- **Maintenance Tracking** – Record asset maintenance and repair history.
- **Asset Disposal** – Manage and document disposed assets.

## Technology Stack

| Technology | Purpose |
|---|---|
| ![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=next.js&logoColor=white) | Full-stack framework |
| ![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB) | User interface |
| ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black) | Programming language |
| ![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=flat&logo=bootstrap&logoColor=white) | UI components and layout |
| ![Bootstrap Icons](https://img.shields.io/badge/Bootstrap_Icons-7952B3?style=flat&logo=bootstrap&logoColor=white) | Interface icons |
| ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white) | Custom styling |
| ![Lucide](https://img.shields.io/badge/Lucide-000000?style=flat&logo=lucide&logoColor=white) | Interface icons |
| ![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat&logo=supabase&logoColor=white) | Backend, database, and authentication |
| ![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=flat&logo=chart.js&logoColor=white) | Data visualization |


## 📸 Screenshots

### Authentication & Dashboard

| Login | Dashboard |
|:---:|:---:|
| <img src="public/readme/login.png" alt="Login" width="400" /> | <img src="public/readme/dashboard.png" alt="Dashboard" width="400" /> |

### Inventory Management

| Inventory | Asset Details |
|:---:|:---:|
| <img src="public/readme/inventory.png" alt="Inventory" width="400" /> | <img src="public/readme/asset-details.png" alt="Asset Details" width="400" /> |

### Asset Operations

| Register Inventory | Issuance |
|:---:|:---:|
| <img src="public/readme/register-inv.png" alt="Register Inventory" width="400" /> | <img src="public/readme/issuance.png" alt="Issuance" width="400" /> |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/)
- npm

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/rtch-cntlls/assetflow.git
   ```

2. Navigate to the project folder:

   ```bash
   cd srms
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env.local` file and configure your Supabase credentials:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.
