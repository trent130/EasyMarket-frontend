import apiClient from '@/services/api-client';
import type { ReviewQueryParams } from '../../types/common';
import { Review } from '@/types/marketplace';
import { handleApiError } from '@/utils/errorHandling';

// Reviews
export const fetchReviews = async (params?: ReviewQueryParams): Promise<Review[]> => {
  try {
    const response = await apiClient.get<Review[]>('/marketplace/reviews/', { params });
    return response.data;
  } catch (error) {
    throw handleApiError(error)
  }
};

// Create Review
export const createReview = async (data: Partial<Review>): Promise<Review> => {
  try {
    const response = await apiClient.post<Review>('/marketplace/reviews/', data);
    return response.data;
  } catch (error) {
    throw handleApiError(error)
  }
};

// Update Review
export const updateReview = async (id: number, data: Partial<Review>): Promise<Review> => {
  try {
    const response = await apiClient.put<Review>(`/marketplace/reviews/${id}/`, data);
    return response.data;
  } catch (error) {
    throw handleApiError(error)
  }
};

// Delete Review
export const deleteReview = async (id: number): Promise<void> => {
  try {
    await apiClient.delete<void>(`/marketplace/reviews/${id}/`);
  } catch (error) {
    throw handleApiError(error)
  }
};

export default apiClient;