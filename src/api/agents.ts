// api/agents.ts
// TypeScript API client for agent management

import { Agent, AgentRatings } from '../lib/types';
import { API_BASE_URL } from './api';

export interface AgentCreateRequest {
  name: string;
  country: string;
  city: string;
  ratings: AgentRatings;
  automationEnabled: boolean;
}

export interface AgentUpdateRequest {
  name?: string;
  country?: string;
  city?: string;
  ratings?: AgentRatings;
  automationEnabled?: boolean;
}

export interface AgentStats {
  totalAgents: number;
  autoLearningAgents: number;
  averageRatings: AgentRatings;
  overallAverageRating: number;
  topAgents: Array<{
    id: string;
    name: string;
    avgRating: number;
  }>;
  totalFeedbacks: number;
}

class AgentAPIClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Create a new agent
   */
  async createAgent(agent: AgentCreateRequest): Promise<Agent> {
    const response = await fetch(`${this.baseUrl}/agents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(agent),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to create agent');
    }

    return response.json();
  }

  /**
   * Get all agents with optional filters
   */
  async getAllAgents(options?: {
    skip?: number;
    limit?: number;
    automationEnabled?: boolean;
    country?: string;
  }): Promise<Agent[]> {
    const params = new URLSearchParams();
    
    if (options?.skip !== undefined) params.append('skip', options.skip.toString());
    if (options?.limit !== undefined) params.append('limit', options.limit.toString());
    if (options?.automationEnabled !== undefined) {
      params.append('automation_enabled', options.automationEnabled.toString());
    }
    if (options?.country) params.append('country', options.country);

    const url = `${this.baseUrl}/agents?${params.toString()}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Failed to fetch agents');
    }

    return response.json();
  }

  /**
   * Get agent by ID
   */
  async getAgentById(id: string): Promise<Agent> {
    const response = await fetch(`${this.baseUrl}/agents/${id}`);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Agent not found');
      }
      throw new Error('Failed to fetch agent');
    }

    return response.json();
  }

  /**
   * Update an agent
   */
  async updateAgent(id: string, updates: AgentUpdateRequest): Promise<Agent> {
    const response = await fetch(`${this.baseUrl}/agents/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Agent not found');
      }
      const error = await response.json();
      throw new Error(error.detail || 'Failed to update agent');
    }

    return response.json();
  }

  /**
   * Toggle automation for an agent
   */
  async toggleAutomation(id: string, enabled: boolean): Promise<Agent> {
    const response = await fetch(
      `${this.baseUrl}/agents/${id}/automation?enabled=${enabled}`,
      {
        method: 'PATCH',
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Agent not found');
      }
      throw new Error('Failed to toggle automation');
    }

    return response.json();
  }

  /**
   * Delete an agent
   */
  async deleteAgent(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/agents/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Agent not found');
      }
      throw new Error('Failed to delete agent');
    }
  }

  /**
   * Get statistics summary
   */
  async getStatsSummary(): Promise<AgentStats> {
    const response = await fetch(`${this.baseUrl}/agents/stats/summary`);

    if (!response.ok) {
      throw new Error('Failed to fetch statistics');
    }

    return response.json();
  }

  /**
   * Search agents
   */
  async searchAgents(query: string): Promise<Agent[]> {
    const response = await fetch(`${this.baseUrl}/agents/search/${encodeURIComponent(query)}`);

    if (!response.ok) {
      throw new Error('Failed to search agents');
    }

    return response.json();
  }
}

// Export singleton instance
export const agentAPI = new AgentAPIClient();

// Export class for custom instances
export { AgentAPIClient };