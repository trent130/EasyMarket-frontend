import { StaticPage, MetaTags, FAQ, FAQCategory, ContactMessage, Testimonial, SiteSettings } from '@/types/staticpages';
import apiClient from '../api-client';


export const staticPagesApi = {
  // Static Pages
  getPage: async (slug: string): Promise<StaticPage> => {
    const response = await apiClient.get<StaticPage>(`/api/pages/${slug}/`);
    return response.data;
  },

  getHomePage: async (): Promise<StaticPage> => {
    const response = await apiClient.get<StaticPage>('/api/pages/home/');
    return response.data;
  },

  getPageMeta: async (slug: string): Promise<MetaTags> => {
    const response = await apiClient.get<MetaTags>(`/api/pages/${slug}/meta/`);
    return response.data;
  },

  // FAQs
  getAllFAQs: async (): Promise<FAQ[]> => {
    const response = await apiClient.get<FAQ[]>('/api/faqs/');
    return response.data;
  },

  getFAQsByCategory: async (): Promise<FAQCategory[]> => {
    const response = await apiClient.get<FAQCategory[]>('/api/faqs/categories/');
    return response.data;
  },

  searchFAQs: async (query: string): Promise<FAQ[]> => {
    const response = await apiClient.get<FAQ[]>('/api/faqs/search/', {
      params: { q: query }
    });
    return response.data;
  },

  // Contact
  sendContactMessage: async (data: ContactMessage): Promise<any> => {
    const response = await apiClient.post('/api/contact/', data);
    return response.data;
  },

  // Testimonials
  getTestimonials: async (): Promise<Testimonial[]> => {
    const response = await apiClient.get<Testimonial[]>('/api/testimonials/');
    return response.data;
  },

  getFeaturedTestimonials: async (): Promise<Testimonial[]> => {
    const response = await apiClient.get<Testimonial[]>('/api/testimonials/featured/');
    return response.data;
  },

  addTestimonial: async (data: Omit<Testimonial, 'id' | 'student' | 'created_at' | 'is_featured'>): Promise<Testimonial> => {
    const response = await apiClient.post<Testimonial>('/api/testimonials/', data);
    return response.data;
  },

  // Site Settings
  getSiteSettings: async (): Promise<SiteSettings> => {
    const response = await apiClient.get<SiteSettings>('/api/settings/');
    return response.data;
  },

  // Newsletter
  subscribeNewsletter: async (email: string, name?: string): Promise<any> => {
    const response = await apiClient.post('/api/newsletter/subscribe/', {
      email,
      name
    });
    return response.data;
  },

  // Feedback
  submitFeedback: async (data: {
    type: 'bug' | 'feature' | 'content' | 'other';
    subject: string;
    description: string;
    screenshot?: File;
  }): Promise<any> => {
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
  },

  // SEO
  getSitemap: async (): Promise<any> => {
    const response = await apiClient.get('/api/seo/sitemap/');
    return response.data;
  },

  getRobots: async (): Promise<any> => {
    const response = await apiClient.get('/api/seo/robots/');
    return response.data;
  },

  getMetaTags: async (): Promise<MetaTags> => {
    const response = await apiClient.get<MetaTags>('/api/seo/meta-tags/');
    return response.data;
  },

  // Analytics
  getPageViews: async (slug: string): Promise<any> => {
    const response = await apiClient.get(`/api/analytics/page-views/`, {
      params: { slug }
    });
    return response.data;
  },

  getPopularPages: async (): Promise<any> => {
    const response = await apiClient.get('/api/analytics/popular-pages/');
    return response.data;
  }
};