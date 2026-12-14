# Fleet Manager

![Angular](https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-TS-blue?style=for-the-badge)
![SCSS](https://img.shields.io/badge/SCSS-CC6699?style=for-the-badge&logo=sass&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)

![PrimeNG](https://img.shields.io/badge/PrimeNG-6C2BD9?style=for-the-badge&logo=primeng&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white)
![FullCalendar](https://img.shields.io/badge/FullCalendar-3788D8?style=for-the-badge&logo=fullcalendar&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-Jasmine%20%26%20Karma-8A4Baf?style=for-the-badge&logo=jasmine&logoColor=white)

![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Firebase Auth](https://img.shields.io/badge/Firebase_Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Jest](https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white)

## Table of Contents

- [Fleet Manager](#fleet-manager)
  - [Table of Contents](#table-of-contents)
  - [Application Overview](#application-overview)
    - [Main Features](#main-features)
  - [Technologies](#technologies)
  - [Architecture](#architecture)
    - [Application Architecture](#application-architecture)
  - [Installation](#installation)
    - [Quick start](#quick-start)
  - [Development Workflow](#development-workflow)
    - [Branch naming](#branch-naming)
    - [Commit messages](#commit-messages)
    - [Typical workflow](#typical-workflow)
  - [Usage](#usage)
  - [Roadmap](#roadmap)
  - [Project Preview](#project-preview)
  - [Tests](#tests)
  - [Documentation](#documentation)
  - [Contribution](#contribution)
  - [License](#license)
  - [Author](#author)

---

## Application Overview

Fleet Manager is an Angular 22 application designed to help users manage their personal vehicle garage. It allows users to organize their vehicles, share access with other users through an invitation system, track vehicle locations, schedule vehicle usage through an interactive calendar, and visualize detailed usage statistics.

The application follows a modular architecture based on reusable components and integrates user authentication, route guards, API communication, state management, reactive forms with validation, and data persistence.

### Main Features

- **User Authentication:** Register and sign in using an email address and password. Each user has an independent account with their own personal data.
- **Vehicle Management (CRUD):** Create, view, update, and delete vehicles within your personal garage. The vehicle table includes search and sorting capabilities to quickly find and organize vehicles. Vehicle owners have full control over their vehicles and their configuration.
- **Vehicle Sharing and Permissions:** Invite other users to a vehicle by email. The invited user gets access only after accepting the invitation, and the owner can see and cancel the pending invitations and remove users at any time. Users with granted access can view vehicle information, update locations, create and manage usage events, and access statistics, while owner-only actions such as editing, sharing or deleting the vehicle remain restricted to the owner.
- **Invitations and Notifications:** Receive vehicle invitations in the notification bell and accept or decline them. Accepting an invitation adds the vehicle to your garage.
- **Interactive Map:** View all registered vehicles on an interactive map. Vehicle locations can be updated by dragging and dropping markers or by using the geolocation feature to automatically set a vehicle's location based on the user's current position. The map also supports filtering vehicles to display a specific vehicle.
- **Vehicle Usage Calendar:** Schedule vehicle usage events with specific start and end dates and times.
- **Event Management (CRUD):** Create, view, update, and delete usage events directly from the calendar.
- **Usage Validation:** Prevent overlapping usage events for the same vehicle and validate that event time ranges are logically consistent, avoiding invalid schedules where the end time occurs before the start time.
- **Dynamic Filtering:** Filter usage events by vehicle or display events from the entire garage.
- **Comments:** Add comments to scheduled events.
- **Statistics Dashboard:**
  - Total accumulated usage hours per vehicle.
  - Most-used vehicle.
  - Distribution of usage hours by day of the week.
  - Filter by period: This Month, This Year, and All Time.

Fleet Manager provides a centralized solution for managing vehicles, planning usage, and analyzing vehicle activity through an integrated platform.

---

## Technologies

| Area | Technologies |
| --- | --- |
| Frontend | `Angular 22`, `TypeScript`, `SCSS`, `HTML5` |
| UI libraries and visualization | `PrimeNG`, `Leaflet`, `FullCalendar`, `Chart.js` |
| Backend | `NestJS`, `MongoDB` |
| Authentication | `Firebase Authentication` |
| Testing | `Jasmine & Karma`, `Jest` |

---

## Architecture

Fleet Manager follows a **feature-based architecture**, where the application is organized by business domains instead of grouping files only by their technical role. The code is divided into three main areas: `core` (application-wide infrastructure), `features` (self-contained business domains such as `auth`, `vehicle`, `invitations`, `map`, `calendar`, and `graphics`), and `shared` (reusable building blocks).

The repository is organized as a monorepo: the Angular application lives in `frontend/` and the NestJS API lives in `backend/`.

### Application Architecture

The following diagram illustrates the main components of Fleet Manager and their interactions.

```mermaid
flowchart TD
    U["User"] --> F["Angular Frontend"]
    F -->|"Authentication"| A["Firebase Authentication"]
    F -->|"HTTP requests"| B["NestJS Backend API"]
    B -->|"Database operations"| D[("MongoDB")]
```

The frontend handles the user interface and authentication flow, while the backend exposes the API and manages persistent application data.

The full explanation of the system architecture and repository structure is available in the [architecture guide](docs/architecture.md).

---

## Installation

Fleet Manager is organized as a monorepo with two independent applications:

- `frontend/` → Angular 22 application.
- `backend/` → NestJS API.

Both applications need to be running to use the real backend API. The frontend can also run independently using mock data by setting `dataSource` to `'mock'`. When configured to use the API, the application automatically falls back to mock data if the backend becomes unavailable.

### Quick start

Start the frontend independently using mock data. This is the quickest way to try Fleet Manager without configuring or starting the backend.

Prerequisites: Node.js v22.22.3 or higher and the Angular CLI (`npm install -g @angular/cli`).

Clone the repository and install the frontend dependencies:

```bash
git clone https://github.com/JordiMiravet/FleetManager.git
cd FleetManager/frontend
npm install
```

From the `frontend/` folder, edit (or create) `src/environments/environment.development.ts`, the file used by `ng serve`, with your Firebase configuration, and set `dataSource` to `'mock'` (recommended for a quick trial without the backend) or `'api'` (requires the backend running).

Firebase Authentication is required in every mode: mock data only replaces the vehicles and events normally provided by the backend.

Start the frontend:

```bash
ng serve
```

Open http://localhost:4200 in your browser.

For the Firebase setup, the environment files, the backend configuration, and more details, see the [full installation guide](docs/installation.md).

---

## Development Workflow

This project follows a simple Git workflow to keep contributions consistent and easy to review. Work is organized into epics, tasks, and pull requests, so every change can be traced from its objective to its implementation.

```text
Epic
 └─ Task          (linked to its parent epic in GitHub)
     └─ Pull Request   (references the task it implements)
```

The detailed conventions for epics, tasks, and pull requests are documented in the [development workflow guide](docs/development-workflow.md). GitHub loads the matching templates automatically from the [`.github`](.github) folder when you create an issue or open a pull request.

### Branch naming

Create a new branch from `main` using the following convention:

```text
<type>/<task-number>-<short-description>
```

Examples:

```text
feature/234-document-development-workflow
fix/198-handle-null-response
docs/234-update-readme
```

### Commit messages

Commit messages follow this format:

```text
<type>(<scope>): <short description in English> (#<task-number>)
```

Examples:

```text
feat(vehicle): add vehicle filtering (#145)
fix(calendar): prevent overlapping events (#182)
docs(readme): document development workflow (#234)
```

Keep commit messages concise, write them in English, and focus each commit on a single logical change.

### Typical workflow

```bash
git checkout -b docs/234-development-workflow

# Make your changes

git add .
git commit -m "docs(readme): document development workflow (#234)"

git push --set-upstream origin docs/234-development-workflow
```

Then open a Pull Request targeting `main` and reference the related task. See the [pull request workflow](docs/development-workflow.md#pull-request-workflow) for details.

---

## Usage

A step-by-step guide to using the application (registration, vehicle management, invitations, map, calendar, and statistics) is available in the [usage guide](docs/usage.md). For a summary of what the application does, see [Main Features](#main-features).

---

## Roadmap

This project is continuously evolving to improve its scalability, maintainability, and production readiness. The planned features and architectural improvements are documented in the [project roadmap](docs/roadmap.md).

---

## Project Preview

The following section showcases the main features of the application through animated previews.

**User Registration**

![Register](docs/images/RM-register.gif)

**User Login**

![Login](docs/images/RM-login.gif)

**Vehicle Management**

![Create Vehicle](docs/images/RM-vehicle-create.gif)
![Edit Vehicle](docs/images/RM-vehicle-edit.gif)
![Delete Vehicle](docs/images/RM-vehicle-delete.gif)

**Vehicle Filtering**

![Vehicle Filter](docs/images/RM-vehicle-filter.gif)

**Interactive Map**

![Drag & Drop](docs/images/RM-map_drag-drop.gif)
![Geolocation Update Button](docs/images/RM-map_geolocation-button.gif)

**Vehicle Usage Calendar**

![Create Event](docs/images/RM-event-create.gif)
![Edit Event](docs/images/RM-event-edit.gif)

**Event Filtering**

![Event filter](docs/images/RM-event-filter.gif)

**Event Validation**

![Overlap validation](docs/images/RM-event-valid-overlap.gif)
![Event time validation](docs/images/RM-event-valid-time.gif)

**Statistics Dashboard**

![Graphics](docs/images/RM-graphics.gif)

---

## Tests

The project uses Jasmine and Karma for unit testing Angular components and services, and Jest for the NestJS backend. The frontend aims to keep test coverage above 90%. Run all frontend unit tests from the `frontend/` folder with:

```bash
ng test
```

The testing strategy, how to run the tests for a specific feature, and the current coverage are documented in the [testing guide](docs/testing.md).

---

## Documentation

The following table provides an overview of the project's documentation, including detailed guides in the [`docs`](docs) folder and additional guidelines and policies at the repository root:

| Guide | Description |
| --- | --- |
| [Installation](docs/installation.md) | Full setup of the frontend and the backend, including Firebase and environment configuration. |
| [Architecture Decision Records](docs/decisions/index.md) | Documented architectural decisions, including their context and consequences. |
| [Usage](docs/usage.md) | Step-by-step guide to using the application, from registration to vehicles, map, calendar and statistics. |
| [Architecture](docs/architecture.md) | Feature-based architecture and project structure. |
| [Testing](docs/testing.md) | Testing strategy, how to run the tests, and current coverage. |
| [Development Workflow](docs/development-workflow.md) | Conventions for epics, tasks, branches, commits, and pull requests. |
| [Contribution Guidelines](CONTRIBUTING.md) | Policy and guidelines for reporting issues and proposing changes. |
| [Security Policy](SECURITY.md) | How to privately report vulnerabilities and the project's security scope. |
| [Roadmap](docs/roadmap.md) | Planned features and architectural improvements. |

---

## Contribution

Fleet Manager is a personal portfolio project and is not offered as open-source software. Contributions are not accepted without prior agreement from the project author.

Bug reports and improvement suggestions are welcome. If you would like to propose a change, open an issue first to discuss it with the author before implementing it.

For more information about reporting issues, proposing changes, and contribution guidelines, see the [CONTRIBUTING.md](CONTRIBUTING.md).

To report a bug or suggest an improvement, open an issue in the [GitHub repository](https://github.com/JordiMiravet/FleetManager/issues).

---

## License

Copyright (c) 2026 Jordi Miravet. All rights reserved.

Fleet Manager is a personal project published for portfolio presentation, demonstration, and professional evaluation purposes. Public access to this repository does not grant permission to reuse its source code. See the [LICENSE](LICENSE) file for the full copyright and usage terms.

---

## Author

[**Jordi Miravet**](https://www.linkedin.com/in/jordimiravet-dev/)

---

[↑ Back to top](#fleet-manager)
