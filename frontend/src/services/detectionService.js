
import API from './api'
import { ENDPOINTS } from '../utils/constants'

// Analyze account using profile data
export const analyzeAccount = async (payload) => {
  const response = await API.post(
    ENDPOINTS.predictionAnalyze,
    payload
  )

  return response.data
}

// Analyze account using username from backend dataset
export const analyzeAccountByUsername = async (username) => {
  if (!username || !username.trim()) {
    throw new Error('Please enter a username.')
  }

  const response = await API.get(
    ENDPOINTS.analyzeByUsername(username.trim())
  )

  return response.data
}

// Bot Detection using username
export const detectBotByUsername = async (username) => {
  if (!username || !username.trim()) {
    throw new Error('Please enter a username.')
  }

  const response = await API.get(
    ENDPOINTS.botDetectionByUsername(username.trim())
  )

  return response.data
}

// Get Bot Detection statistics from backend database
export const getBotDetectionStats = async () => {
  const response = await API.get(
    ENDPOINTS.botDetectionStats
  )

  return response.data
}

// Bot Engagement Detection using username
export const analyzeEngagementByUsername = async (username) => {
  if (!username || !username.trim()) {
    throw new Error('Please enter a username.')
  }

  const response = await API.get(
    ENDPOINTS.engagementByUsername(username.trim())
  )

  return response.data
}

// Network analysis
export const analyzeNetwork = async (connections) => {
  const response = await API.post(
    ENDPOINTS.networkAnalyze,
    { connections }
  )

  return response.data
}

// Check backend connection
export const checkBackendHealth = async () => {
  const response = await API.get(
    ENDPOINTS.health
  )

  return response.data
}

// Dashboard API integration pending
export const getDashboardSummary = async () => {
  throw new Error('New Dashboard API integration is pending.')
}



// import API from './api'
// import { ENDPOINTS } from '../utils/constants'

// // Analyze account using profile data
// export const analyzeAccount = async (payload) => {
//   const response = await API.post(
//     ENDPOINTS.predictionAnalyze,
//     payload
//   )
//   return response.data
// }

// // Analyze account using username from backend dataset
// export const analyzeAccountByUsername = async (username) => {
//   if (!username || !username.trim()) {
//     throw new Error('Please enter a username.')
//   }

//   const response = await API.get(
//     ENDPOINTS.analyzeByUsername(username.trim())
//   )

//   return response.data
// }

// // Bot Detection using username
// export const detectBotByUsername = async (username) => {
//   if (!username || !username.trim()) {
//     throw new Error('Please enter a username.')
//   }

//   const response = await API.get(
//     ENDPOINTS.botDetectionByUsername(username.trim())
//   )

//   return response.data
// }

// // BON Engagement Detection using username
// export const analyzeEngagementByUsername = async (username) => {
//   if (!username || !username.trim()) {
//     throw new Error('Please enter a username.')
//   }

//   const response = await API.get(
//     ENDPOINTS.engagementByUsername(username.trim())
//   )

//   return response.data
// }

// // Network analysis: sends [{ source, target }, ...] and returns graph findings // NEW
// export const analyzeNetwork = async (connections) => {
//   const response = await API.post(ENDPOINTS.networkAnalyze, { connections })
//   return response.data
// }

// // Check backend connection
// export const checkBackendHealth = async () => {
//   const response = await API.get(ENDPOINTS.health)
//   return response.data
// }

// // Dashboard API integration pending
// export const getDashboardSummary = async () => {
//   throw new Error('New Dashboard API integration is pending.')
// }