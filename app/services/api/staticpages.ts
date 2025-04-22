import { 
  StaticPage, 
  MetaTags, 
  FAQ, 
  FAQCategory, 
  ContactMessage, 
  Testimonial, 
  SiteSettings 
} from '@/types/staticpages';
import apiClient from '@/services/api-client';
import { handleApiError } from '@/utils/errorHandling';


export const staticPagesApi = {
  // Static Pages
  getPage: async (slug: string): Promise<StaticPage> => {
    try {
      const response = await apiClient.get<StaticPage>(`/api/pages/${slug}/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getHomePage: async (): Promise<StaticPage> => {
    try {
      const response = await apiClient.get<StaticPage>('/api/pages/home/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getPageMeta: async (slug: string): Promise<MetaTags> => {
    try {
      const response = await apiClient.get<MetaTags>(`/api/pages/${slug}/meta/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // FAQs
  getAllFAQs: async (): Promise<FAQ[]> => {
    try {
      const response = await apiClient.get<FAQ[]>('/api/faqs/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getFAQsByCategory: async (): Promise<FAQCategory[]> => {
    try {
      const response = await apiClient.get<FAQCategory[]>('/api/faqs/categories/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  searchFAQs: async (query: string): Promise<FAQ[]> => {
    try {
      const response = await apiClient.get<FAQ[]>('/api/faqs/search/', {
        params: { q: query }
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Contact
  sendContactMessage: async (data: ContactMessage): Promise<any> => {
    try {
      const response = await apiClient.post('/api/contact/', data);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Testimonials
  getTestimonials: async (): Promise<Testimonial[]> => {
    try {
      const response = await apiClient.get<Testimonial[]>('/api/testimonials/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getFeaturedTestimonials: async (): Promise<Testimonial[]> => {
    try {
      const response = await apiClient.get<Testimonial[]>('/api/testimonials/featured/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  addTestimonial: async (data: Omit<Testimonial, 'id' | 'student' | 'created_at' | 'is_featured'>): Promise<Testimonial> => {
    try {
      const response = await apiClient.post<Testimonial>('/api/testimonials/', data);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Site Settings
  getSiteSettings: async (): Promise<SiteSettings> => {
    try {
      const response = await apiClient.get<SiteSettings>('/api/settings/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Newsletter
  subscribeNewsletter: async (email: string, name?: string): Promise<any> => {
    try {
      const response = await apiClient.post('/api/newsletter/subscribe/', {
        email,
        name
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Feedback
  submitFeedback: async (data: {
    type: 'bug' | 'feature' | 'content' | 'other';
    subject: string;
    description: string;
    screenshot?: File;
  }): Promise<any> => {
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) {
          formData.append(key, value);
        }
      });
  
      const response = await apiClient.post('/api/feedback/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // SEO
  getSitemap: async (): Promise<any> => {
    try {
      const response = await apiClient.get('/api/seo/sitemap/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getRobots: async (): Promise<any> => {
    try {
      const response = await apiClient.get('/api/seo/robots/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getMetaTags: async (): Promise<MetaTags> => {
    try {
      const response = await apiClient.get<MetaTags>('/api/seo/meta-tags/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Analytics
  getPageViews: async (slug: string): Promise<any> => {
    try {
      const response = await apiClient.get(`/api/analytics/page-views/`, {
        params: { slug }
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getPopularPages: async (): Promise<any> => {
    try {
      const response = await apiClient.get('/api/analytics/popular-pages/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  }
};