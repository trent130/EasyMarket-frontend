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
import { toList } from './pagination';


export const staticPagesApi = {
  // Static Pages
  getPage: async (slug: string): Promise<StaticPage> => {
    try {
      const response = await apiClient.get<StaticPage>(`/pages/${slug}/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getHomePage: async (): Promise<StaticPage> => {
    try {
      const response = await apiClient.get<StaticPage>('/pages/home/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getPageMeta: async (slug: string): Promise<MetaTags> => {
    try {
      const response = await apiClient.get<MetaTags>(`/pages/${slug}/meta/`);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // FAQs
  getAllFAQs: async (): Promise<FAQ[]> => {
    try {
      const response = await apiClient.get<unknown>('/faqs/');
      return toList<FAQ>(response.data);
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getFAQsByCategory: async (): Promise<FAQCategory[]> => {
    try {
      const response = await apiClient.get<unknown>('/faqs/categories/');
      return toList<FAQCategory>(response.data);
    } catch (error) {
      throw handleApiError(error)
    }
  },

  searchFAQs: async (query: string): Promise<FAQ[]> => {
    try {
      const response = await apiClient.get<unknown>('/faqs/search/', {
        params: { q: query }
      });
      return toList<FAQ>(response.data);
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Contact
  sendContactMessage: async (data: ContactMessage): Promise<any> => {
    try {
      const response = await apiClient.post('/contact/', data);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Testimonials
  getTestimonials: async (): Promise<Testimonial[]> => {
    try {
      const response = await apiClient.get<unknown>('/testimonials/');
      return toList<Testimonial>(response.data);
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getFeaturedTestimonials: async (): Promise<Testimonial[]> => {
    try {
      const response = await apiClient.get<unknown>('/testimonials/featured/');
      return toList<Testimonial>(response.data);
    } catch (error) {
      throw handleApiError(error)
    }
  },

  addTestimonial: async (data: Omit<Testimonial, 'id' | 'student' | 'created_at' | 'is_featured'>): Promise<Testimonial> => {
    try {
      const response = await apiClient.post<Testimonial>('/testimonials/', data);
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Site Settings
  getSiteSettings: async (): Promise<SiteSettings> => {
    try {
      const response = await apiClient.get<SiteSettings>('/settings/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Newsletter
  subscribeNewsletter: async (email: string, name?: string): Promise<any> => {
    try {
      const response = await apiClient.post('/newsletter/subscribe/', {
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
  
      const response = await apiClient.post('/feedback/', formData, {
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
      const response = await apiClient.get('/seo/sitemap/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getRobots: async (): Promise<any> => {
    try {
      const response = await apiClient.get('/seo/robots/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getMetaTags: async (): Promise<MetaTags> => {
    try {
      const response = await apiClient.get<MetaTags>('/seo/meta-tags/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  // Analytics
  getPageViews: async (slug: string): Promise<any> => {
    try {
      const response = await apiClient.get(`/admin/analytics/`, {
        params: { slug }
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  },

  getPopularPages: async (): Promise<any> => {
    try {
      const response = await apiClient.get('/pages/');
      return response.data;
    } catch (error) {
      throw handleApiError(error)
    }
  }
};