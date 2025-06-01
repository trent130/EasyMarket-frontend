# Development Setup Guide

This document provides instructions for setting up the development environment for our Next.js frontend application that integrates with our Django backend.

## Prerequisites

- Node.js (v18 or higher)
- npm (package manager)
- Git
- VS Code (recommended)
- Python 3.10 or higher (for backend development)
- Modern browser with developer tools

## Installation

1. Clone the repository:
```bash
git clone https://github.com/your-org/easymarket-frontend.git
cd easymarket-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_OAUTH_PROVIDERS=google,github
NEXT_PUBLIC_UPLOAD_MAX_SIZE=5242880
```

## Development Server

1. Start the development server:
```bash
npm run dev
```

2. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
├── app/
│   ├── components/     # Reusable components
│   ├── hooks/         # Custom React hooks
│   ├── lib/           # Utility functions
│   ├── services/      # API services
│   ├── styles/        # Global styles
│   └── types/         # TypeScript types
├── public/           # Static assets
├── docs/            # Documentation
└── tests/           # Test files
```

## VS Code Setup

1. Install recommended extensions:
```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next"
  ]
}
```

2. Configure workspace settings:
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

## Available Scripts

```bash
# Development
npm run dev         # Start development server
npm run lint        # Run ESLint (must pass)
npm run test        # Run tests
npm run type-check  # Run TypeScript compiler

# Production
npm run build       # Build for production (zero warnings required)
npm run start       # Start production server
```

## Testing

1. Run unit tests:
```bash
npm run test
```

2. Run tests in watch mode:
```bash
npm run test:watch
```

3. Run e2e tests:
```bash
npm run test:e2e
```

## Code Style

We use ESLint and Prettier for code formatting:

```bash
# Format code
npm run format

# Check formatting
npm run format:check
```

## Git Workflow

1. Create a new branch:
```bash
git checkout -b feature/your-feature
```

2. Make your changes and commit:
```bash
git add .
git commit -m "feat: add new feature"
```

3. Push changes and create PR:
```bash
git push origin feature/your-feature
```

## Backend Integration

1. Clone the backend repository:
```bash
git clone https://github.com/your-org/easymarket-backend.git
cd easymarket-backend
```

2. Follow backend setup instructions in its README

3. Start both servers:
```bash
# Terminal 1 (Frontend)
npm run dev

# Terminal 2 (Backend)
python manage.py runserver
```

## Environment Configuration

### Development
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_ENV=development
NEXT_PUBLIC_DEBUG=true
```

### Production
```env
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_ENV=production
NEXT_PUBLIC_DEBUG=false
```

## Debugging

1. Browser DevTools:
- React Developer Tools
- Network tab for API requests
- Console for errors

2. VS Code Debugging:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "launch",
      "name": "Next.js: Debug",
      "url": "http://localhost:3000",
      "webRoot": "${workspaceFolder}"
    }
  ]
}
```

## Common Issues

1. **CORS Errors**
- Check API URL configuration
- Verify backend CORS settings
- Use proper credentials mode

2. **Build Errors**
- Clear `.next` directory
- Update dependencies
- Check TypeScript errors

3. **Hot Reload Issues**
- Restart development server
- Clear browser cache
- Check file watchers

## Notes

1. Keep dependencies up to date
2. Follow coding standards
3. Write tests for new features
4. Document API changes
5. Use TypeScript for type safety

