// api/inquiries.ts
// TypeScript API client for inquiry management

import {
  Inquiry,
  ShipmentDetails,
  CriteriaWeights,
  RankedAgent,
} from '../lib/types';
import { API_BASE_URL } from './api';

export interface InquiryCreateRequest {
  shipmentDetails: ShipmentDetails;
  criteriaWeights: CriteriaWeights;
  shortlistSize: 3 | 4 | 5;
}

export interface InquiryUpdateRequest {
  shipmentDetails?: ShipmentDetails;
  criteriaWeights?: CriteriaWeights;
  shortlistSize?: 3 | 4 | 5;
  status?: 'draft' | 'completed' | 'archived';
}

export interface InquiryStats {
  totalInquiries: number;
  completed: number;
  drafts: number;
  topRoutes: Array<{
    route: string;
    count: number;
  }>;
}

class InquiryAPIClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Create new inquiry with TOPSIS ranking
   */
  async createInquiry(inquiry: InquiryCreateRequest): Promise<Inquiry> {
    const response = await fetch(`${this.baseUrl}/inquiries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(inquiry),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to create inquiry');
    }

    return response.json();
  }

  /**
   * Preview agent rankings without saving
   */
  async previewRanking(inquiry: InquiryCreateRequest): Promise<RankedAgent[]> {
    const response = await fetch(`${this.baseUrl}/inquiries/preview`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(inquiry),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to preview rankings');
    }

    return response.json();
  }

  /**
   * Get all inquiries with optional filtering
   */
  async getAllInquiries(options?: {
    skip?: number;
    limit?: number;
    status?: 'draft' | 'completed' | 'archived';
  }): Promise<Inquiry[]> {
    const params = new URLSearchParams();

    if (options?.skip !== undefined)
      params.append('skip', options.skip.toString());
    if (options?.limit !== undefined)
      params.append('limit', options.limit.toString());
    if (options?.status) params.append('status', options.status);

    const url = `${this.baseUrl}/inquiries?${params.toString()}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Failed to fetch inquiries');
    }

    return response.json();
  }

  /**
   * Get inquiry by ID
   */
  async getInquiryById(id: string): Promise<Inquiry> {
    const response = await fetch(`${this.baseUrl}/inquiries/${id}`);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Inquiry not found');
      }
      throw new Error('Failed to fetch inquiry');
    }

    return response.json();
  }

  /**
   * Update an inquiry
   */
  async updateInquiry(
    id: string,
    updates: InquiryUpdateRequest
  ): Promise<Inquiry> {
    const response = await fetch(`${this.baseUrl}/inquiries/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Inquiry not found');
      }
      const error = await response.json();
      throw new Error(error.detail || 'Failed to update inquiry');
    }

    return response.json();
  }

  /**
   * Delete an inquiry
   */
  async deleteInquiry(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/inquiries/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Inquiry not found');
      }
      throw new Error('Failed to delete inquiry');
    }
  }

  /**
   * Get inquiry statistics
   */
  async getInquiryStats(): Promise<InquiryStats> {
    const response = await fetch(`${this.baseUrl}/inquiries/stats/summary`);

    if (!response.ok) {
      throw new Error('Failed to fetch statistics');
    }

    return response.json();
  }
}

// Export singleton instance
export const inquiryAPI = new InquiryAPIClient();

// Export class for custom instances
export { InquiryAPIClient };