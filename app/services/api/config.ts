// Centralized API Configuration
const getEnvVar = (key: string, defaultValue: string): string => {
  if (typeof window !== 'undefined') {
    // Client-side: use window.location or other client-side logic
    return defaultValue;
  }
  // Server-side: try to access process.env
  try {
    return (globalThis as any).process?.env?.[key] || defaultValue;
  } catch {
    return defaultValue;
  }
};

export const API_CONFIG = {
  BASE_URL: getEnvVar('NEXT_PUBLIC_API_BASE_URL', 'http://localhost:8000'),
  WS_URL: getEnvVar('NEXT_PUBLIC_WS_URL', 'ws://localhost:8000/ws'),
  
  // Common headers for all requests
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  
  // Request configuration
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
  
  // All API endpoints centralized
  ENDPOINTS: {
    // Authentication & User Management
    AUTH: {
      TOKEN: '/users/token/',
      REFRESH: '/users/token/refresh/',
      LOGOUT: '/users/logout/',
      REGISTER: '/users/signup/',
      SIGNIN: '/users/signin/',
      ME: '/users/me/',
      PROFILE: '/users/student-profile/',
      FORGOT_PASSWORD: '/users/forgot_password/',
      RESET_PASSWORD: '/users/reset_password/',
      VERIFY_EMAIL: '/users/verify-email/',
      RESEND_VERIFICATION: '/users/resend-verification/',
      CHANGE_PASSWORD: '/users/change-password/',
      DELETE_ACCOUNT: '/users/delete-account/',
      SECURITY_QUESTIONS: '/users/security-questions/',
      SESSIONS: '/users/sessions/',
      TERMINATE_SESSION: (id: string) => `/users/sessions/${id}/`,
      TERMINATE_ALL_SESSIONS: '/users/sessions/',
      SETTINGS: '/users/settings/',
      PREFERENCES: '/users/preferences/',
    },
    
    // Two-Factor Authentication
    TWO_FA: {
      ENABLE: '/users/enable-2fa/',
      VERIFY: '/users/verify-2fa/',
      DISABLE: '/users/disable-2fa/',
      STATUS: '/users/2fa-status/',
      VALIDATE: '/users/validate-2fa/',
      REGENERATE_BACKUP: '/users/regenerate-2-fa/',
    },
    
    // Products & Categories
    PRODUCTS: {
      LIST: '/products/products/',
      DETAIL: (slug: string) => `/products/products/${slug}/`,
      CREATE: '/products/products/',
      UPDATE: (id: number) => `/products/products/${id}/`,
      DELETE: (id: number) => `/products/products/${id}/`,
      SEARCH: '/products/products/search/',
      CONDITIONS: '/products/products/conditions/',
      REVIEWS: (productId: number) => `/products/products/${productId}/reviews/`,
      MY_PRODUCTS: '/products/products/my-products/',
      MY_PRODUCT_DETAIL: (id: number) => `/products/products/my-products/${id}/`,
      MY_PRODUCT_STATUS: (id: number) => `/products/products/my-products/${id}/status/`,
      MY_PRODUCT_IMAGES: (id: number) => `/products/products/my-products/${id}/images/`,
      DRAFT: {
        CREATE: '/products/products/my-products/draft/',
        GET: (id: number) => `/products/products/my-products/draft/${id}/`,
        UPDATE: (id: number) => `/products/products/my-products/draft/${id}/`,
        DELETE: (id: number) => `/products/products/my-products/draft/${id}/`,
        PUBLISH: (id: number) => `/products/products/my-products/draft/${id}/publish/`,
        VALIDATE: '/products/products/my-products/validate/',
        UPLOAD_IMAGE: '/products/products/my-products/upload-image/',
        DELETE_IMAGE: '/products/products/my-products/delete-image/'
      }
    },
    
    CATEGORIES: {
      LIST: '/products/categories/',
      DETAIL: (slug: string) => `/products/categories/${slug}/`,
      CREATE: '/products/categories/',
      UPDATE: (id: number) => `/products/categories/${id}/`,
      DELETE: (id: number) => `/products/categories/${id}/`,
      STATS: '/products/categories/stats/',
    },
    
    // Marketplace & Shopping
    MARKETPLACE: {
      WISHLIST: '/marketplace/api/wishlist/',
      WISHLIST_BY_SELLER: '/marketplace/api/wishlist/by-seller/',
      CART: '/marketplace/cart/',
      CART_ITEMS: '/marketplace/cart/items/',
      CART_ITEM: (id: number) => `/marketplace/cart/items/${id}/`,
      SEARCH: '/marketplace/search/',
      RECOMMENDATIONS: '/marketplace/recommendations/',
      REVIEWS: '/marketplace/reviews/',
      REVIEW: (id: number) => `/marketplace/reviews/${id}/`,
    },
    
    // Orders & Payments
    ORDERS: {
      LIST: '/orders/orders/',
      DETAIL: (id: number) => `/orders/orders/${id}/`,
      CREATE: '/orders/orders/',
      UPDATE: (id: number) => `/orders/orders/${id}/`,
      CANCEL: (id: number) => `/orders/orders/${id}/cancel/`,
      TRACK: (id: number) => `/orders/orders/${id}/track/`,
      HISTORY: '/orders/orders/history/',
      STATS: '/orders/orders/stats/',
    },
    
    PAYMENTS: {
      METHODS: '/payment/methods/',
      ADD_METHOD: '/payment/methods/',
      REMOVE_METHOD: (id: number) => `/payment/methods/${id}/`,
      INITIATE: '/payment/initiate/',
      VERIFY: '/payment/verify/',
      STATUS: '/payment/status/',
      RECEIPT: '/payment/receipt/',
      REFUND: '/payment/refund/',
      HISTORY: '/payment/history/',
      MPESA: {
        STK_PUSH: '/payment/mpesa/stk-push/',
        CALLBACK: '/payment/mpesa/callback/',
        QUERY: '/payment/mpesa/query/',
      }
    },
    
    // Textbooks
    TEXTBOOKS: {
      SEARCH: '/marketplace/api/textbooks/search/',
      DETAIL: (isbn: string) => `/marketplace/api/textbooks/${isbn}/`,
      IMAGES: (isbn: string) => `/marketplace/api/textbooks/${isbn}/images/`,
      COURSE_CODES: '/marketplace/api/textbooks/course_codes/',
      ISBN_LOOKUP: (isbn: string) => `/marketplace/api/textbooks/${isbn}/lookup/`,
      CREATE: '/marketplace/api/textbooks/',
      UPDATE: (isbn: string) => `/marketplace/api/textbooks/${isbn}/`,
      DELETE: (isbn: string) => `/marketplace/api/textbooks/${isbn}/`,
    },
    
    // Messaging & Chat
    CHAT: {
      MESSAGES: '/chat/messages/',
      MESSAGE_DETAIL: (id: number) => `/chat/messages/${id}/`,
      MESSAGE_MESSAGES: (id: number) => `/chat/messages/${id}/messages/`,
      MESSAGE_READ: (id: number) => `/chat/messages/${id}/read/`,
      CONVERSATIONS: '/chat/conversations/',
      CONVERSATION: (id: number) => `/chat/conversations/${id}/`,
      SEND_MESSAGE: '/chat/messages/send/',
      MARK_READ: '/chat/messages/mark-read/',
    },
    
    // Admin & Analytics
    ADMIN: {
      USERS: '/admin/users/',
      USER_DETAIL: (id: number) => `/admin/users/${id}/`,
      USER_UPDATE: (id: number) => `/admin/users/${id}/`,
      USER_DELETE: (id: number) => `/admin/users/${id}/`,
      STATS: '/admin/stats/',
      ANALYTICS: '/admin/analytics/',
      REPORTS: '/admin/reports/',
      SETTINGS: '/admin/settings/',
    },
    
    ANALYTICS: {
      DASHBOARD: '/analytics/dashboard/',
      SALES: '/analytics/sales/',
      PRODUCTS: '/analytics/products/',
      USERS: '/analytics/users/',
      ORDERS: '/analytics/orders/',
      REVENUE: '/analytics/revenue/',
    },
    
    // Static Pages & Content
    PAGES: {
      FOOTER: '/api/footer/',
      STATIC_PAGES: '/staticpages/',
      STATIC_PAGE: (slug: string) => `/staticpages/${slug}/`,
      FAQ: '/staticpages/faq/',
      CONTACT: '/staticpages/contact/',
      ABOUT: '/staticpages/about/',
      TERMS: '/staticpages/terms/',
      PRIVACY: '/staticpages/privacy/',
    },
    
    // Notifications
    NOTIFICATIONS: {
      LIST: '/notifications/',
      MARK_READ: (id: number) => `/notifications/${id}/read/`,
      MARK_ALL_READ: '/notifications/mark-all-read/',
      DELETE: (id: number) => `/notifications/${id}/`,
      SETTINGS: '/notifications/settings/',
    },
    
    // WebSocket endpoints
    WEBSOCKET: {
      NOTIFICATIONS: '/ws/notifications/',
      CHAT: '/ws/chat/',
      ORDERS: '/ws/orders/',
    }
  }
} as const;

export type ApiEndpoint = typeof API_CONFIG.ENDPOINTS; 

