// api/feedback.ts
// Updated TypeScript API client with rating history support

export interface IncidentFlags {
  delay: boolean;
  damage: boolean;
  billingIssues: boolean;
  communicationIssues: boolean;
  documentationIssues: boolean;
  missedCutoff: boolean;
}

export interface AgentRatings {
  costCompetitiveness: number;
  onTimeDelivery: number;
  reliability: number;
  transparency: number;
  serviceQuality: number;
  flexibilityCommunication: number;
}

export interface FeedbackCreate {
  agentId: string;
  mode: 'LCL' | 'FCL' | 'Air' | 'Courier';
  incoterm: string;
  route: string;
  date?: string;
  incidentFlags: IncidentFlags;
  detailedComment: string;
}

export interface Feedback {
  id: string;
  agentId: string;
  agentName: string;
  mode: string;
  incoterm: string;
  route: string;
  date?: string;
  incidentFlags: IncidentFlags;
  detailedComment: string;
  calculatedRatings?: Record<string, number>;
  sentimentScore?: number;
  createdAt: string;
  updatedAt: string;
}

export interface FeedbackResponse {
  message: string;
  feedbackId: string;
  calculatedRatings: Record<string, number>;
  sentimentScore: number;
  ratingChanges: {
    previous: Record<string, number>;
    new: Record<string, number>;
    calculated_for_feedback: Record<string, number>;
  };
}

export interface RatingHistory {
  id: string;
  agentId: string;
  agentName: string;
  feedbackId: string;
  previousRatings: AgentRatings;
  newRatings: AgentRatings;
  changeReason: string; // "feedback_added" or "manual_update"
  changedAt: string;
}

export interface FeedbackStats {
  totalFeedbacks: number;
  feedbacksByAgent: Array<{
    agentId: string;
    agentName: string;
    count: number;
  }>;
  incidentDistribution: {
    delay: number;
    damage: number;
    billingIssues: number;
    communicationIssues: number;
    documentationIssues: number;
    missedCutoff: number;
  };
  modeDistribution: Record<string, number>;
  averageSentiment: number;
}

const API_BASE_URL = 'http://localhost:8000';

class FeedbackAPIClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Create new feedback (automatically updates agent ratings)
   */
  async createFeedback(feedback: FeedbackCreate): Promise<FeedbackResponse> {
    const response = await fetch(`${this.baseUrl}/feedbacks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(feedback),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to create feedback');
    }

    return response.json();
  }

  /**
   * Get all feedbacks
   */
  async getAllFeedbacks(options?: {
    skip?: number;
    limit?: number;
    agentId?: string;
    mode?: string;
  }): Promise<Feedback[]> {
    const params = new URLSearchParams();

    if (options?.skip !== undefined)
      params.append('skip', options.skip.toString());
    if (options?.limit !== undefined)
      params.append('limit', options.limit.toString());
    if (options?.agentId) params.append('agent_id', options.agentId);
    if (options?.mode) params.append('mode', options.mode);

    const url = `${this.baseUrl}/feedbacks?${params.toString()}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Failed to fetch feedbacks');
    }

    return response.json();
  }

  /**
   * Get feedbacks for specific agent
   */
  async getAgentFeedbacks(
    agentId: string,
    options?: { skip?: number; limit?: number }
  ): Promise<Feedback[]> {
    const params = new URLSearchParams();

    if (options?.skip !== undefined)
      params.append('skip', options.skip.toString());
    if (options?.limit !== undefined)
      params.append('limit', options.limit.toString());

    const url = `${this.baseUrl}/feedbacks/agent/${agentId}?${params.toString()}`;
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Agent not found');
      }
      throw new Error('Failed to fetch agent feedbacks');
    }

    return response.json();
  }

  /**
   * Get rating history for an agent (last 10 changes)
   */
  async getAgentRatingHistory(
    agentId: string,
    limit: number = 10
  ): Promise<RatingHistory[]> {
    const url = `${this.baseUrl}/agents/${agentId}/rating-history?limit=${limit}`;
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Agent not found');
      }
      throw new Error('Failed to fetch rating history');
    }

    return response.json();
  }

  /**
   * Get feedback by ID
   */
  async getFeedbackById(id: string): Promise<Feedback> {
    const response = await fetch(`${this.baseUrl}/feedbacks/${id}`);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Feedback not found');
      }
      throw new Error('Failed to fetch feedback');
    }

    return response.json();
  }

  /**
   * Delete feedback
   */
  async deleteFeedback(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/feedbacks/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Feedback not found');
      }
      throw new Error('Failed to delete feedback');
    }
  }

  /**
   * Get feedback statistics
   */
  async getFeedbackStats(): Promise<FeedbackStats> {
    const response = await fetch(`${this.baseUrl}/feedbacks/stats/summary`);

    if (!response.ok) {
      throw new Error('Failed to fetch statistics');
    }

    return response.json();
  }
}

// Export singleton instance
export const feedbackAPI = new FeedbackAPIClient();

// Export class for custom instances
export { FeedbackAPIClient };