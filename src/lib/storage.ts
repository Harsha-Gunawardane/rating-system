
import { MOCK_AGENTS } from './mockData';
import { Agent, Inquiry } from './types';

const AGENTS_KEY = 'freight_agents';
const INQUIRIES_KEY = 'freight_inquiries';

// Agent storage
export function getAgents(): Agent[] {
  const stored = localStorage.getItem(AGENTS_KEY);
  if (!stored) {
    localStorage.setItem(AGENTS_KEY, JSON.stringify(MOCK_AGENTS));
    return MOCK_AGENTS;
  }
  return JSON.parse(stored);
}

export function saveAgents(agents: Agent[]): void {
  localStorage.setItem(AGENTS_KEY, JSON.stringify(agents));
}

export function addAgent(agent: Agent): void {
  const agents = getAgents();
  agents.push(agent);
  saveAgents(agents);
}

export function updateAgent(updatedAgent: Agent): void {
  const agents = getAgents();
  const index = agents.findIndex(a => a.id === updatedAgent.id);
  if (index !== -1) {
    agents[index] = updatedAgent;
    saveAgents(agents);
  }
}

export function deleteAgent(agentId: string): void {
  const agents = getAgents();
  const filtered = agents.filter(a => a.id !== agentId);
  saveAgents(filtered);
}

// Inquiry storage
export function getInquiries(): Inquiry[] {
  const stored = localStorage.getItem(INQUIRIES_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function saveInquiry(inquiry: Inquiry): void {
  const inquiries = getInquiries();
  const existingIndex = inquiries.findIndex(i => i.id === inquiry.id);
  if (existingIndex !== -1) {
    inquiries[existingIndex] = inquiry;
  } else {
    inquiries.unshift(inquiry);
  }
  localStorage.setItem(INQUIRIES_KEY, JSON.stringify(inquiries));
}

export function deleteInquiry(inquiryId: string): void {
  const inquiries = getInquiries();
  const filtered = inquiries.filter(i => i.id !== inquiryId);
  localStorage.setItem(INQUIRIES_KEY, JSON.stringify(filtered));
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
