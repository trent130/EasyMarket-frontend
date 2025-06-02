export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api',
  WS_URL: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws',
  ENDPOINTS: {
    AUTH: {
      TOKEN: '/users/auth/signin/', // Changed from token to signin to match backend
      REFRESH: '/users/auth/token/refresh/',
      LOGOUT: '/users/auth/logout/',
      REGISTER: '/users/auth/signup/',
      ME: '/users/auth/me/',
      SESSION: '/api/auth/session',
      WEBSOCKET: '/ws/notifications/'
    },
    PRODUCTS: {
      LIST: '/products/products/',
      DETAIL: (slug: string) => `/products/products/${slug}/`,
      REVIEWS: (productId: number) => `/products/products/${productId}/reviews/`,
      CONDITIONS: '/products/products/conditions/',
      MY_PRODUCTS: '/products/products/my-products/',
      CATEGORIES: '/products/categories/',
      CATEGORY_DETAILS: (slug: string) => `/products/categories/${slug}/`,
      MY_PRODUCT_DETAIL: (id: number) => `/products/products/my-products/${id}/`,
      MY_PRODUCT_STATUS: (id: number) => `/products/products/my-products/${id}/status/`,
      MY_PRODUCT_IMAGES: (id: number) => `/products/products/my-products/${id}/images/`,
      SEARCH: '/products/products/search/',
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
    MARKETPLACE: {
      WISHLIST: '/marketplace/wishlist/',
      WISHLIST_BY_SELLER: '/marketplace/wishlist/by-seller/',
      CART: '/marketplace/cart/',
      CART_ADD: '/marketplace/cart/items/',
      SEARCH: '/marketplace/search/',
      RECOMMENDATIONS: '/marketplace/recommendations/',
      MESSAGES: '/marketplace/messages/',
      MESSAGE_DETAIL: (id: number) => `/marketplace/messages/${id}/`,
      MESSAGE_MESSAGES: (id: number) => `/marketplace/messages/${id}/messages/`,
      MESSAGE_READ: (id: number) => `/marketplace/messages/${id}/read/`,
      REVIEWS: '/marketplace/reviews/',
      ORDERS: '/marketplace/orders/'
    },
    TEXTBOOKS: {
      SEARCH: '/marketplace/textbooks/search/',
      DETAIL: (isbn: string) => `/marketplace/textbooks/${isbn}/`,
      IMAGES: (isbn: string) => `/marketplace/textbooks/${isbn}/images/`,
      COURSE_CODES: '/marketplace/textbooks/course-codes/',
      ISBN_LOOKUP: (isbn: string) => `/marketplace/textbooks/lookup/${isbn}/`
    },
    PAGES: {
      FOOTER: '/pages/footer/'
    }
  },
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000 // 1 second
} as const;

export type ApiEndpoint = typeof API_CONFIG.ENDPOINTS; 


 // BASE: 'users/auth/', TODO: look into this and how i would intergrate into the remaining so that i avoid repetitions