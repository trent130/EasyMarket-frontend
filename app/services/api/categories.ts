import { CategoryStats } from '@/types/common';
import apiClient from '../api-client';
import type { ApiResponse }  from '@/types/api';
import { Category } from '@/types';

// Categories
export const fetchCategories = async (): Promise<Category[]> => {
  const response = await apiClient.get<ApiResponse<Category>>('/categories/');
  return response.data.results || [];
};

export const fetchCategoryBySlug = async (slug: string): Promise<Category> => {
  const response = await apiClient.get<Category>(`/categories/${slug}/`);
  return response.data;
};

// Category Products
export const fetchCategoryProducts = async (slug: string): Promise<Category[]> => {
  const response = await apiClient.get<ApiResponse<Category>>(`/categories/${slug}/products/`);
  return response.data.results || [];
};

// Featured Categories
export const fetchFeaturedCategories = async (): Promise<Category[]> => {
  const response = await apiClient.get<ApiResponse<Category>>('/categories/featured/');
  return response.data.results || [];
};

export const fetchCategoryStats = async (categoryId: number): Promise<CategoryStats> => {
  const response = await apiClient.get<CategoryStats>(`/categories/${categoryId}/stats/`);
  return response.data;
};