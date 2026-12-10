# HTTPScan – HTTP Security Header Analyzer

## Project Overview

HTTPScan is a web-based security assessment tool that analyzes HTTP response headers of websites. It identifies missing security headers, calculates a security score out of 100, and provides recommendations to improve website security.

## Features

- **Dashboard:** Displays project security statistics and scan information.
- **Security Scanner:** Scans a website by entering its URL.
- **Security Overview:** Displays the security score and scan summary.
- **Findings & Fixes:** Identifies missing or weak HTTP security headers and suggests improvements.
- **Smart Fix Generator:** Generates configuration suggestions for Apache, Nginx, and Express.
- **Report Generator:** Generates a security assessment report that can be printed or saved as PDF.

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js

## HTTP Security Headers Analyzed

1. Content-Security-Policy (CSP)
2. Strict-Transport-Security (HSTS)
3. X-Frame-Options
4. X-Content-Type-Options
5. Referrer-Policy
6. Permissions-Policy
7. Cross-Origin-Opener-Policy (COOP)

## Security Score

| Score | Security Level |
|---|---|
| 90–100 | Excellent |
| 75–89 | Good |
| 50–74 | Moderate |
| 25–49 | Poor |
| 0–24 | Critical |

## Project Structure

```text
HTTPScan/
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── routes/
│   └── scanner.js
├── services/
│   └── headerAnalyzer.js
├── utils/
│   └── validator.js
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

1. Clone the repository:

```bash
git clone https://github.com/vineet9761/Cyber-Security-Mini-Project.git
```

2. Open the project folder:

```bash
cd Cyber-Security-Mini-Project
```

3. Install dependencies:

```bash
npm install
```

4. Start the server:

```bash
npm start
```

5. Open the application in your browser using the local address and port configured in `server.js`.

## API Endpoint

**Method:** POST

**Endpoint:** `/api/scan`

**Example request body:**

```json
{
  "url": "https://example.com"
}
```

## Project Objective

The main objective of HTTPScan is to help users understand website security header configurations and identify opportunities to improve HTTP security.

## Future Scope

- More advanced security checks.
- Exportable detailed reports.
- Improved URL and network security validation.
- Additional server configuration suggestions.

## Disclaimer

HTTPScan is an educational HTTP security header assessment tool. Its results are based on response-header analysis and do not represent a complete penetration test or guarantee that a website is secure.