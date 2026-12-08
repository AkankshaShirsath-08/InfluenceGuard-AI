
import API from './api'

// Fetch all reports from MySQL backend
export const getReports = async () => {
  const response = await API.get('/api/v1/reports/')
  return response.data
}

// Fetch a single report by ID
export const getReportDetails = async (reportId) => {
  if (!reportId) {
    throw new Error('Report ID is required.')
  }

  const response = await API.get(
    `/api/v1/reports/${reportId}`
  )

  return response.data
}

// Delete is not supported by the current backend
export const deleteReport = async () => {
  throw new Error(
    'Delete report API is not available in the backend yet.'
  )
}

// Export functionality will be handled by the Reports page
export const exportReport = async () => {
  throw new Error(
    'Backend report export API is not available yet.'
  )
}
