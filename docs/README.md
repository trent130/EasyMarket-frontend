# EasyMarket Frontend Documentation

Welcome to the documentation for the EasyMarket frontend application. This Next.js application integrates with our Django backend to provide a modern e-commerce experience.

## Overview

EasyMarket is a full-featured e-commerce platform built with:
- Next.js 15.2.4 for the frontend
- Django for the backend
- TypeScript for type safety
- Tailwind CSS + Material-UI for styling
- SWR for data fetching
- JWT for authentication
- Dark theme by default with theme switching
- Optimized image handling with Next.js Image
- Cross-browser compatibility (Chrome, Firefox, Safari)

## Getting Started

1. [Recent Updates](./recent-updates.md)
   - Latest improvements and fixes
   - Performance optimizations
   - Breaking changes and migration notes

2. [Development Setup](./development-setup.md)
   - Environment setup
   - Installation guide
   - Running locally

3. [Authentication Flow](./authentication-flow.md)
   - JWT authentication
   - OAuth integration
   - Session management

4. [Features](./features/)
   - [Authentication](./features/authentication.md)
   - [Two-Factor Auth](./features/two-factor-auth.md)
   - [Profile Management](./features/profile-management.md)
   - [Data Export](./features/data-export.md)
   - [Third-Party Apps](./features/third-party-apps.md)

5. [Security](./security/README.md)
   - Security best practices
   - CORS configuration
   - API security

6. [Performance](./performance-best-practices.md)
   - Component optimization
   - API integration
   - Asset management
   - Build quality standards

7. [UI/UX Improvements](./ui-ux-improvements.md)
   - Dark theme implementation
   - Responsive design enhancements
   - Cross-browser compatibility
   - Accessibility improvements

8. [Image Optimization](./image-optimization-guide.md)
   - Next.js Image component usage
   - Build warnings resolution
   - Performance improvements
   - Migration guide

9. [Troubleshooting](./troubleshooting.md)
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

4. **Performance & Quality**
   - Code splitting and lazy loading
   - Next.js Image optimization (automatic WebP/AVIF)
   - Caching strategies with SWR
   - Performance monitoring
   - Zero build warnings policy
   - Cross-browser grid compatibility

5. **UI/UX Features**
   - Modern dark theme (default)
   - Light/dark theme switching
   - Responsive design for all devices
   - Backdrop blur navigation
   - Professional loading states
   - Error boundaries and graceful fallbacks

## Development

### Prerequisites
- Node.js v18+
- npm (package manager)
- Git
- VS Code (recommended)
- Modern browser (Chrome, Firefox, Safari)

### Quick Start
```bash
# Clone repository
git clone https://github.com/trent130/easymarket-frontend.git

# Install dependencies
npm install

# Set up environment
cp .env.example .env.local

# Start development server
npm run dev
```

### Available Scripts
```bash
npm run dev       # Start development server
npm run build     # Build for production (zero warnings required)
npm run start     # Start production server
npm run test      # Run tests
npm run lint      # Run linter (must pass for production)
npm run type-check # Check TypeScript types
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

