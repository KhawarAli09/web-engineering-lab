# AI Usage Statement – Web Engineering Lab 07

**Student Name:** Khawar Ali  
**Course:** Web Engineering  
**Lab:** Lab 07 – Next.js Server and Client Components

## AI Tools Used

ChatGPT was used as a learning and development assistance tool during this lab.

## Purpose of AI Usage

AI assistance was used for:

- Understanding Next.js Server Components and Client Components.
- Learning file-based routing and layouts.
- Understanding server-side data loading using JSON files.
- Implementing client-side interactivity using `useState`.
- Understanding Server Actions and form submission.
- Implementing `revalidatePath()` to refresh updated page data.
- Identifying and fixing errors related to file locations and module imports.

## Student Contribution

I created and organized the project files, implemented the lab tasks, tested the application, and resolved errors with the help of AI guidance. I reviewed and understood the provided code before using it.

## Declaration

AI was used as a supporting learning tool. The implementation was tested and reviewed by me, and I take responsibility for the submitted work.


## Lab 08 – AI Usage Declaration

### 1. AI Tool Used
- Tool: ChatGPT
- Purpose: Assistance with API design, implementation, debugging, and documentation.

### 2. AI Assistance

AI assistance was used for:
- Designing GET and POST API endpoints.
- Implementing offset and cursor pagination.
- Implementing request validation and error handling.
- Implementing idempotency using an in-memory Map.
- Preparing PowerShell commands for API testing.
- Preparing API documentation.

### 3. Code Reviewed and Tested

The following implementation areas were reviewed and tested:
- GET endpoint with offset pagination.
- GET endpoint with cursor pagination.
- POST endpoint for creating feedback.
- Idempotency key validation and replay handling.
- Error handling for invalid JSON and feedback fields.

### 4. Testing Performed

The API was tested manually using PowerShell.

The following scenarios were tested:
- Successful feedback creation.
- Repeated request with the same idempotency key.
- Reusing an idempotency key with different data.
- Invalid JSON request.
- Empty name.
- Message exceeding 1000 characters.
- Missing idempotency key.
- GET pagination.
- Compatibility with the original Lab 07 feedback page.

All reported test cases produced their expected results.

### 5. Limitations Identified

The in-memory idempotency Map does not persist after server restarts and is not shared between multiple server instances. Concurrent requests can also cause race conditions.

The JSON file storage approach also has limitations for concurrent writes.

A database with transaction support and unique constraints would be more suitable for production.

### 6. Student Responsibility

AI-generated suggestions were reviewed and tested during implementation. The student remains responsible for understanding the code, verifying its behavior, and explaining the implementation during the lab evaluation.

## Lab 09 – Database and Drizzle ORM

- Used ChatGPT to understand Drizzle ORM, database constraints, migrations, transactions, and indexes.
- Used AI assistance to review and debug TypeScript code for PGlite and Drizzle queries.
- Used AI assistance to understand and resolve the N+1 query problem.
- Tested the scripts and application locally to verify the results.