# My Documents Server

A Node.js, Express, and TypeScript backend API for managing documents, tracking operation history, exporting Hebrew PDF files via PDFKit, and handling errors centrally[cite: 11, 12, 15].

## Features

- **Documents API:** CRUD operations and query filtering for documents, with request validation and user context (`x-user-id`)[cite: 11, 12].
- **Operation History:** Tracks actions performed across the application using middleware and dedicated history modules[cite: 12].
- **Hebrew PDF Export:** Generates downloadable PDFs using `PDFKit` with the bundled `Rubik` font (`Rubik-Regular.ttf`), right alignment, and Hebrew word-order handling[cite: 11, 12].
- **Centralized Error Handling:** Custom `AppError` hierarchy normalized inside `errorMiddleware`, including converting malformed JSON payloads (`SyntaxError`) into `400 Bad Request` responses[cite: 11, 12].
- **Postman Collection:** Includes `Documents Server API.postman_collection.json` and environment configuration files under `config/` for end-to-end API testing[cite: 11, 12].

## Project Structure

```text
config/
├── custom-environment-variables.json
└── default.json
src/
├── assets/
│   └── fonts/
│       └── Rubik-Regular.ttf
├── documents/
│   ├── api/
│   │   └── document-api.ts
│   ├── models/
│   │   └── document-model.ts
│   ├── repository/
│   │   └── document-repository.ts
│   └── service/
│       ├── document-service.ts
│       └── pdf-service.ts
├── history/
│   ├── api/
│   │   └── history-api.ts
│   ├── models/
│   │   └── operation-model.ts
│   ├── repository/
│   │   └── history-repository.ts
│   └── service/
│       └── history-service.ts
├── middlewares/
│   ├── error-middleware.ts
│   ├── history-middleware.ts
│   ├── user-id-middleware.ts
│   └── validation-middleware.ts
├── utils/
│   ├── db.ts
│   ├── errors.ts
│   ├── escapeRegex.ts
│   └── logger.ts
├── app.ts
└── main.ts
.env.example
.gitignore
Documents Server API.postman_collection.json
package.json
package-lock.json
tsconfig.json
```

## Setup & Running

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a local `.env` file based on `.env.example` (`.env` is ignored by Git)[cite: 12, 13].
3. Run the server according to the scripts defined in `package.json`[cite: 12].

## API Testing

Import `Documents Server API.postman_collection.json` into Postman to test document creation, queries, error handling (such as invalid JSON returning `400`), and PDF export[cite: 11, 12].
