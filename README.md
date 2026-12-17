# Full Stack Open - Submissions

![Cover](cover.jpg)

## Description
Repository containing exercises and projects completed for the **Full Stack Open** course (University of Helsinki).

## Repository Structure

- `part0` - `part2`: Web fundamentals, React, server communication, and data handling.
- `part3`: **Node.js / Express** backend, REST APIs, **MongoDB / Mongoose**, validation, **JWT** authentication, and deployment.
- `part4`: Backend integration testing, user management, `async/await`, and authentication middleware.
- `part5`:
  - `bloglist-frontend`: **React** frontend with token-based auth and `localStorage`, **React Router**, **MaterialUI**, and unit/component tests with **Vitest + React Testing Library**.
  - `bloglist-e2e`: End-to-end tests with **Playwright** and a test-mode database reset endpoint.

## Quick Start (Part 5 - Bloglist)

1. **Backend in test mode** (from the backend folder in `part4`):
   ```bash
   npm run start:test
   ```
2. **React frontend** (in `part5/bloglist-frontend`):
   ```bash
   npm install
   npm run dev
   ```
3. **Unit tests** (in `part5/bloglist-frontend`):
   ```bash
   npm test
   ```
4. **Playwright E2E tests** (in `part5/bloglist-e2e`, with both backend and frontend running):
   ```bash
   npm install
   npx playwright install
   npm test
   ```

> Environment variables and sensitive credentials (e.g. MongoDB URI, JWT secret, `.env` files) are not committed to version control. Configure your local `.env` files before running the apps.
