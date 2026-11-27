function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function calculateReputationScore({ completedContracts = 0, disputeCount = 0, reviewScore = 0 }) {
  const score = 500 + completedContracts * 35 + Number(reviewScore || 0) * 100 - disputeCount * 80;
  return clamp(Math.round(score), 0, 1000);
}

function createComplaint({ userId, type = 'Tranh chấp', description = '', evidence = [] }) {
  return {
    userId,
    type,
    description,
    evidence: Array.isArray(evidence) ? evidence : [String(evidence)],
    status: 'open',
    createdAt: new Date().toISOString()
  };
}

module.exports = {
  calculateReputationScore,
  createComplaint
};
