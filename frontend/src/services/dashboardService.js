
import API from './api'

// New backend currently supports health check only.
// Dashboard summary and trends APIs are not available yet.

export const getDashboardSummary = async () => {
  const res = await API.get('/health')
  return {
    data: {
      total_checks: 0,
      total_issues_detected: 0,
      average_risk_score: 0,
      total_reports: 0,
      risk_distribution: {
        low: 0,
        medium: 0,
        high: 0,
      },
    },
    backend: res.data,
  }
}

export const getDashboardTrends = async () => {
  return { trends: [] }
}
