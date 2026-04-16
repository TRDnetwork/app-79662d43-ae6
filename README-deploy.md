# Feedback Collector - Deployment Guide

A web app where users can submit feedback with their name and message, which is stored in Supabase and displayed on the page.

## Prerequisites

- Node.js 18+ and npm (for local development)
- A Supabase account and project
- Git (for version control)

## Environment Variables

Create a `.env` file in the project root with the following variables:

```bash
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
PORT=3000
```

Get your Supabase credentials from your project dashboard:
1. Go to https://supabase.com/dashboard
2. Select your project
3. Go to Project Settings > API
4. Copy the Project URL and Service Role Key

## Database Setup

1. Log into your Supabase dashboard
2. Go to the SQL Editor
3. Run the SQL from `db/schema.sql` to create the feedback table and set up Row Level Security

## Deploy to Vercel (Recommended)

This app is configured for serverless deployment on Vercel:

1. Push your code to a GitHub repository
2. Go to https://vercel.com
3. Click "Add New" > "Project"
4. Import your GitHub repository
5. Add the environment variables:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
6. Click "Deploy"

Vercel will automatically:
- Deploy the Express backend as serverless functions at `/api/*`
- Serve the static frontend files (index.html, styles.css, app.js)
- Handle routing automatically

Your app will be available at `https://your-project.vercel.app`

## Local Development

### Option 1: Node.js (Simple)

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your Supabase credentials

# Run the development server
npm run dev
```

Open http://localhost:3000 in your browser.

### Option 2: Docker

```bash
# Build the Docker image
docker build -t feedback-collector .

# Run the container
docker run -p 3000:3000 --env-file .env feedback-collector
```

### Option 3: Docker Compose

Create a `docker-compose.yml` file:

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - SUPABASE_URL=${SUPABASE_URL}
      - SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY}
      - PORT=3000
    restart: unless-stopped
```

Then run:
```bash
docker-compose up -d
```

## Testing

Run the test suite before deployment:

```bash
npm test
```

## Troubleshooting

### Frontend can't connect to backend
- Ensure the backend is running on the correct port (default: 3000)
- Check that CORS is properly configured (already handled in server.js)
- Verify environment variables are set correctly

### Database connection issues
- Verify your Supabase URL and Service Role Key are correct
- Check that the `app_126c_feedback` table exists in your Supabase project
- Ensure Row Level Security policies are properly set up

### Vercel deployment issues
- Check that environment variables are set in Vercel project settings
- Verify the build command is `npm install` (default)
- Check Vercel logs for specific error messages

## Security Notes

1. The app uses Supabase Service Role Key which has full access to your database
2. Consider using Row Level Security with more restrictive policies for production
3. Never commit `.env` files to version control
4. Use environment variables for all sensitive configuration

## Support

For issues with deployment, check:
- Vercel documentation: https://vercel.com/docs
- Supabase documentation: https://supabase.com/docs
- Project README for application-specific details