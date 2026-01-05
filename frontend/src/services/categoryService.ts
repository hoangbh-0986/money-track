import { apiClient } from './api.ts';
import { Category } from '../types/category.ts';

export const categoryService = {
  async fetchAll(): Promise<Category[]> {
    return apiClient.get<Category[]>('/api/categories');
  },
};
