import { Agent, CRITERIA_LABELS, RatingCriteria, RankedAgent } from "./types";

type CriteriaKey = keyof RatingCriteria;

// TOPSIS Algorithm Implementation
export function calculateTOPSIS(
  agents: Agent[],
  weights: RatingCriteria
): RankedAgent[] {
  const criteriaKeys: CriteriaKey[] = [
    'costCompetitiveness',
    'onTimeDelivery',
    'reliability',
    'transparency',
    'serviceQuality',
    'flexibilityCommunication',
  ];

  // Step 1: Create decision matrix
  const matrix = agents.map(agent =>
    criteriaKeys.map(key => agent.ratings[key])
  );

  // Step 2: Normalize the matrix
  const normalized = normalizeMatrix(matrix);

  // Step 3: Apply weights
  const weighted = normalized.map(row =>
    row.map((val, colIdx) => val * weights[criteriaKeys[colIdx]])
  );

  // Step 4: Find ideal best and worst
  const idealBest = criteriaKeys.map((_, colIdx) =>
    Math.max(...weighted.map(row => row[colIdx]))
  );
  const idealWorst = criteriaKeys.map((_, colIdx) =>
    Math.min(...weighted.map(row => row[colIdx]))
  );

  // Step 5: Calculate distances and scores
  const scores = weighted.map(row => {
    const distBest = Math.sqrt(
      row.reduce((sum, val, idx) => sum + Math.pow(val - idealBest[idx], 2), 0)
    );
    const distWorst = Math.sqrt(
      row.reduce((sum, val, idx) => sum + Math.pow(val - idealWorst[idx], 2), 0)
    );
    return distWorst / (distBest + distWorst);
  });

  // Step 6: Rank agents
  const rankedAgents: RankedAgent[] = agents.map((agent, idx) => {
    const score = scores[idx];
    
    // Determine top contributing criteria
    const criteriaContributions = criteriaKeys.map(key => ({
      key,
      contribution: agent.ratings[key] * weights[key],
    }));
    criteriaContributions.sort((a, b) => b.contribution - a.contribution);
    const topCriteria = criteriaContributions.slice(0, 3).map(c => CRITERIA_LABELS[c.key]);

    // Determine strengths
    const strengths: string[] = [];
    if (agent.ratings.costCompetitiveness >= 4.0) strengths.push('Competitive pricing');
    if (agent.ratings.onTimeDelivery >= 4.3) strengths.push('Excellent delivery times');
    if (agent.ratings.reliability >= 4.2) strengths.push('Highly reliable partner');
    if (agent.ratings.transparency >= 4.0) strengths.push('Transparent operations');
    if (agent.ratings.serviceQuality >= 4.2) strengths.push('High service quality');
    if (agent.ratings.flexibilityCommunication >= 4.2) strengths.push('Great communication');

    // Determine risks
    const riskNotes: string[] = [];
    if (agent.ratings.costCompetitiveness < 3.5) riskNotes.push('Higher pricing compared to peers');
    if (agent.ratings.onTimeDelivery < 4.0) riskNotes.push('Occasional delivery delays reported');
    if (agent.ratings.reliability < 4.0) riskNotes.push('Some reliability concerns');
    if (agent.ratings.transparency < 3.8) riskNotes.push('Limited visibility into operations');

    return {
      ...agent,
      topsisScore: Math.round(score * 1000) / 1000,
      rank: 0,
      isShortlisted: false,
      topContributingCriteria: topCriteria,
      strengths: strengths.slice(0, 3),
      riskNotes: riskNotes.slice(0, 2),
    };
  });

  // Sort by score and assign ranks
  rankedAgents.sort((a, b) => b.topsisScore - a.topsisScore);
  rankedAgents.forEach((agent, idx) => {
    agent.rank = idx + 1;
  });

  return rankedAgents;
}

function normalizeMatrix(matrix: number[][]): number[][] {
  const numCols = matrix[0].length;
  const colNorms: number[] = [];

  for (let col = 0; col < numCols; col++) {
    const sumSquares = matrix.reduce((sum, row) => sum + Math.pow(row[col], 2), 0);
    colNorms.push(Math.sqrt(sumSquares));
  }

  return matrix.map(row =>
    row.map((val, colIdx) => (colNorms[colIdx] > 0 ? val / colNorms[colIdx] : 0))
  );
}
