# Feedback Collector - Test Suite

This directory contains tests for the Feedback Collector application.

## Test Structure

- **`app.test.js`** - Frontend unit tests
  - Form validation logic
  - API integration (fetch calls)
  - UI behavior and state management
  - Helper functions (date formatting, HTML escaping)

- **`api.test.js`** - Backend API tests
  - Express endpoint handlers
  - Supabase database interactions
  - Request validation and error handling
  - Health check endpoint

## Running Tests

### Prerequisites
```bash
npm install --save-dev vitest jsdom
```

### Run All Tests
```bash
npx vitest run
```

### Run Tests in Watch Mode
```bash
npx vitest
```

### Run Specific Test File
```bash
npx vitest tests/app.test.js
```

## Test Coverage

The tests cover:

1. **Frontend**:
   - Form submission with validation
   - Loading and displaying feedback
   - Error handling and user feedback
   - Safe HTML rendering (XSS prevention)

2. **Backend**:
   - GET /api/feedback - Retrieve all submissions
   - POST /api/feedback - Submit new feedback
   - Input validation (required fields, trimming)
   - Error responses for failed database operations

3. **Integration**:
   - API communication between frontend and backend
   - Data flow from form submission to display

## Mocking Strategy

- **Supabase Client**: Mocked to avoid actual database calls
- **Fetch API**: Mocked to test HTTP requests without network
- **DOM**: Simulated using JSDOM for browser-like environment
- **Environment Variables**: Mocked for configuration testing

## Notes

- Tests are written using Vitest with Jest-compatible syntax
- Frontend tests simulate user interactions and API calls
- Backend tests focus on request/response handling
- All tests run in Node.js environment (no browser required)