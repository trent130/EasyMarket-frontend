export interface StaticPage {
    id: number;
    title: string;
    slug: string;
    content: string;
    meta_description: string;
    is_published: boolean;
    updated_at: string;
}

export interface FAQ {
    id: number;
    question: string;
    answer: string;
    category: string;
    order: number;
    is_published: boolean;
}

export interface FAQCategory {
    category: string;
    faqs: FAQ[];
}

export interface ContactMessage {
    name: string;
    email: string;
    subject: string;
    message: string;
}

/** ContactMessageSerializer output returned by POST /contact/. */
export interface ContactMessageResponse {
    id: number;
    name: string;
    email: string;
    message: string;
    created_at: string;
}

/** Response of POST /newsletter/subscribe/ and POST /feedback/. */
export interface SubmissionResponse {
    status: string;
}

export interface Testimonial {
    id: number;
    student: {
        id: number;
        name: string;
        avatar?: string;
    };
    content: string;
    rating: number;
    is_featured: boolean;
    created_at: string;
}

export interface SiteSettings {
    site_name: string;
    site_description: string;
    contact_email: string;
    contact_phone: string;
    social_links?: Record<string, string>;
    maintenance_mode: boolean;
}

export interface MetaTags {
    title: string;
    description: string;
    keywords?: string[];
    og_title?: string;
    og_description?: string;
    og_image?: string;
    twitter_card?: 'summary' | 'summary_large_image';
}