# EasyMarket Frontend Documentation

Welcome to the documentation for the EasyMarket frontend application. This Next.js application integrates with our Django backend to provide a modern e-commerce experience.

## Overview

EasyMarket is a full-featured e-commerce platform built with:
- Next.js 14 for the frontend
- Django for the backend
- TypeScript for type safety
- Tailwind CSS for styling
- SWR for data fetching
- JWT for authentication

## Getting Started

1. [Development Setup](./development-setup.md)
   - Environment setup
   - Installation guide
   - Running locally

2. [Authentication Flow](./authentication-flow.md)
   - JWT authentication
   - OAuth integration
   - Session management

3. [Features](./features/)
   - [Authentication](./features/authentication.md)
   - [Two-Factor Auth](./features/two-factor-auth.md)
   - [Profile Management](./features/profile-management.md)
   - [Data Export](./features/data-export.md)
   - [Third-Party Apps](./features/third-party-apps.md)

4. [Security](./security/README.md)
   - Security best practices
   - CORS configuration
   - API security

5. [Performance](./performance-best-practices.md)
   - Component optimization
   - API integration
   - Asset management

6. [Troubleshooting](./troubleshooting.md)
   - Common issues
   - Debugging guide
   - Error handling

## Architecture

### Frontend Structure
```
app/
├── components/     # Reusable UI components
├── hooks/         # Custom React hooks
├── lib/           # Utility functions
├── services/      # API integration
├── styles/        # Global styles
└── types/         # TypeScript definitions
```

### Key Features

1. **Authentication & Authorization**
   - JWT-based authentication
   - Role-based access control
   - OAuth integration
   - Two-factor authentication

2. **User Management**
   - Profile management
   - Security settings
   - Activity tracking
   - Data export

3. **API Integration**
   - RESTful API consumption
   - Real-time updates
   - Error handling
   - Request caching

4. **Performance**
   - Code splitting
   - Image optimization
   - Caching strategies
   - Performance monitoring

## Development

### Prerequisites
- Node.js v18+
- pnpm v8+
- Git
- VS Code (recommended)

### Quick Start
```bash
# Clone repository
git clone https://github.com/your-org/easymarket-frontend.git

# Install dependencies
pnpm install

# Set up environment
cp .env.example .env.local

# Start development server
pnpm dev
```

### Available Scripts
```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm test         # Run tests
pnpm lint         # Run linter
pnpm type-check   # Check types
```

## API Integration

### Base Configuration
```typescript
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});
```

### Authentication
```typescript
// Add auth token to requests
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

## Contributing

1. Create a feature branch
```bash
git checkout -b feature/your-feature
```

2. Make changes and commit
```bash
git commit -m "feat: add new feature"
```

3. Push and create PR
```bash
git push origin feature/your-feature
```

## Environment Variables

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

## Best Practices

1. **Code Quality**
   - Use TypeScript
   - Follow ESLint rules
   - Write unit tests
   - Document components

2. **Performance**
   - Optimize images
   - Implement caching
   - Use code splitting
   - Monitor metrics

3. **Security**
   - Validate inputs
   - Sanitize data
   - Use HTTPS
   - Handle errors

4. **Accessibility**
   - Use semantic HTML
   - Add ARIA labels
   - Test with screen readers
   - Support keyboard navigation

## Support

For support and questions:
1. Check the [Troubleshooting Guide](./troubleshooting.md)
2. Search existing issues
3. Create a new issue if needed

## License

This project is licensed under the MIT License - see the [LICENSE](../LICENSE) file for details.

yes now also look at how the product page responsiveness is handled and every detail like how the icons for add to wishlist and chatui are i see they are not aligned with the product also the page is only covering a prt of the screen like not covering the whole page, so contraining the product filters, look i
also i have suppressed some type checks and linting error during build is that a nice idea?