import { apiClient } from './api.ts';
import { Transaction, TransactionCreateRequest } from '../types/transaction.ts';

export const transactionService = {
  async create(data: TransactionCreateRequest): Promise<Transaction> {
    return apiClient.post<Transaction>('/api/transactions', data);
  },

  async fetchAll(filters?: {
    type?: string;
    categoryId?: number;
    startDate?: string;
    endDate?: string;
    search?: string;
  }): Promise<Transaction[]> {
    const params = new URLSearchParams();
    if (filters?.type) params.append('type', filters.type);
    if (filters?.categoryId) params.append('categoryId', filters.categoryId.toString());
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.search) params.append('search', filters.search);

    const queryString = params.toString();
    const endpoint = queryString ? `/api/transactions?${queryString}` : '/api/transactions';

    return apiClient.get<Transaction[]>(endpoint);
  },
};
