// Centralized API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api',
  WS_URL: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws/marketplace/',

  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },

  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,

  ENDPOINTS: {
    // Authentication — all under /api/users/auth/
    AUTH: {
      TOKEN: '/users/auth/token/',
      REFRESH: '/users/auth/token/refresh/',
      LOGOUT: '/users/auth/logout/',
      REGISTER: '/users/auth/signup/',
      SIGNIN: '/users/auth/signin/',
      ME: '/users/auth/me/',
      PROFILE: '/users/profile/',
      FORGOT_PASSWORD: '/users/auth/forgot-password/',
      RESET_PASSWORD: '/users/auth/reset-password/',
      VERIFY_EMAIL: '/users/auth/verify-email/',
      RESEND_VERIFICATION: '/users/auth/resend-verification/',
      CHANGE_PASSWORD: '/users/auth/change-password/',
      DELETE_ACCOUNT: '/users/auth/me/',
      SECURITY_QUESTIONS: '/users/auth/security-questions/',
      SESSIONS: '/users/auth/sessions/',
      TERMINATE_SESSION: (id: string) => `/users/auth/sessions/${id}/`,
      TERMINATE_ALL_SESSIONS: '/users/auth/sessions/',
      SETTINGS: '/users/auth/settings/',
      PREFERENCES: '/users/auth/preferences/',
    },

    // Two-Factor Authentication — /api/users/auth/2fa/
    TWO_FA: {
      ENABLE: '/users/auth/2fa/enable/',
      VERIFY: '/users/auth/2fa/verify/',
      DISABLE: '/users/auth/2fa/disable/',
      STATUS: '/users/auth/2fa/status/',
      VALIDATE: '/users/auth/2fa/validate/',
      REGENERATE_BACKUP: '/users/auth/2fa/regenerate/',
    },

    // Products — /api/products/
    PRODUCTS: {
      LIST: '/products/products/',
      DETAIL: (slug: string) => `/products/products/${slug}/`,
      CREATE: '/products/products/',
      UPDATE: (id: number) => `/products/products/${id}/`,
      DELETE: (id: number) => `/products/products/${id}/`,
      SEARCH: '/products/products/search/',
      CONDITIONS: '/products/products/conditions/',
      REVIEWS: (slugOrId: string | number) => `/products/products/${slugOrId}/reviews/`,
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
        DELETE_IMAGE: '/products/products/my-products/delete-image/',
      },
    },

    // Categories — /api/products/categories/
    CATEGORIES: {
      LIST: '/products/categories/',
      DETAIL: (slug: string) => `/products/categories/${slug}/`,
      CREATE: '/products/categories/',
      UPDATE: (id: number) => `/products/categories/${id}/`,
      DELETE: (id: number) => `/products/categories/${id}/`,
      STATS: '/products/categories/stats/',
    },

    // Marketplace — /api/marketplace/
    MARKETPLACE: {
      WISHLIST: '/marketplace/wishlist/',
      WISHLIST_ADD: '/marketplace/wishlist/add/',
      WISHLIST_REMOVE: '/marketplace/wishlist/remove/',
      WISHLIST_BY_SELLER: '/marketplace/wishlist/by-seller/',
      CART: '/marketplace/cart/',
      CART_ADD: '/marketplace/cart/add/',
      CART_UPDATE_QUANTITY: '/marketplace/cart/update-quantity/',
      CART_REMOVE: (cartId: number) => `/marketplace/cart/${cartId}/remove/`,
      CART_CLEAR: (cartId: number) => `/marketplace/cart/${cartId}/clear/`,
      SEARCH: '/marketplace/search/',
      RECOMMENDATIONS: '/marketplace/recommendations/',
      REVIEWS: '/marketplace/reviews/',
      REVIEW: (id: number) => `/marketplace/reviews/${id}/`,
    },

    // Orders — /api/orders/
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

    // Payments — /api/payment/
    PAYMENTS: {
      METHODS: '/payment/methods/',
      ADD_METHOD: '/payment/methods/',
      REMOVE_METHOD: (id: number) => `/payment/methods/${id}/`,
      INITIATE: '/payment/mpesa/',
      VERIFY: '/payment/verify/',
      STATUS: '/payment/system-status/',
      RECEIPT: (id: string | number) => `/payment/transactions/${id}/receipt/`,
      REFUND: (id: string | number) => `/payment/transactions/${id}/refund/`,
      HISTORY: '/payment/history/',
      MPESA: {
        STK_PUSH: '/payment/mpesa/',
        CALLBACK: '/payment/mpesa-callback/',
        QUERY: '/payment/verify/',
      },
    },

    // Textbooks — /api/marketplace/textbooks/
    TEXTBOOKS: {
      SEARCH: '/marketplace/textbooks/search/',
      DETAIL: (isbn: string) => `/marketplace/textbooks/${isbn}/`,
      IMAGES: (isbn: string) => `/marketplace/textbooks/${isbn}/images/`,
      COURSE_CODES: '/marketplace/textbooks/course_codes/',
      ISBN_LOOKUP: (isbn: string) => `/marketplace/textbooks/${isbn}/lookup/`,
      CREATE: '/marketplace/textbooks/',
      UPDATE: (isbn: string) => `/marketplace/textbooks/${isbn}/`,
      DELETE: (isbn: string) => `/marketplace/textbooks/${isbn}/`,
    },

    // Messaging — /api/chat/ (not yet wired in backend)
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

    // Admin — /api/admin/
    ADMIN: {
      USERS: '/admin/users/',
      USER_DETAIL: (id: number) => `/admin/users/${id}/`,
      USER_UPDATE: (id: number) => `/admin/users/${id}/`,
      USER_DELETE: (id: number) => `/admin/users/${id}/`,
      STATS: '/admin/dashboard/',
      ANALYTICS: '/admin/analytics/',
      REPORTS: '/admin/reports/',
      SETTINGS: '/admin/settings/',
    },

    // Analytics — /api/admin/analytics/
    ANALYTICS: {
      DASHBOARD: '/admin/analytics/',
      SALES: '/admin/analytics/',
      PRODUCTS: '/admin/analytics/',
      USERS: '/admin/analytics/',
      ORDERS: '/admin/analytics/',
      REVENUE: '/admin/analytics/',
    },

    // Static Pages — /api/pages/
    PAGES: {
      FOOTER: '/footer/',
      STATIC_PAGES: '/pages/',
      STATIC_PAGE: (slug: string) => `/pages/${slug}/`,
      FAQ: '/faqs/',
      CONTACT: '/contact/',
      ABOUT: '/pages/about/',
      TERMS: '/pages/terms/',
      PRIVACY: '/pages/privacy/',
    },

    // Notifications (not yet wired in backend)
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
      CHAT: '/ws/marketplace/',
      ORDERS: '/ws/orders/',
    },
  },
} as const;

export type ApiEndpoint = typeof API_CONFIG.ENDPOINTS;
