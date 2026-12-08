
export const API_BASE_URL = 'http://127.0.0.1:8000'

export const ENDPOINTS = {
  health: '/health',

  authRegister: '/api/v1/auth/register',
  authLogin: '/api/v1/auth/login',
  authMe: '/api/v1/auth/me',
  authUpdateProfile: '/api/v1/auth/profile',

  predictionAnalyze: '/api/v1/prediction/analyze',

  networkAnalyze: '/api/v1/network/analyze',

  analyzeByUsername: (username) =>
    `/api/v1/prediction/by-username/${encodeURIComponent(username)}/analyze`,

  botDetectionByUsername: (username) =>
    `/api/v1/prediction/bot-detection/${encodeURIComponent(username)}`,

  // Bot Detection statistics
  botDetectionStats: '/api/v1/prediction/bot-detection/stats',

  engagementByUsername: (username) =>
    `/api/v1/engagement/by-username/${encodeURIComponent(username)}/analyze`,
}

export const RISK_LEVELS = ['Low', 'Medium', 'High']

export const RISK_COLORS = {
  Low: '#16a37a',
  Medium: '#e6a23c',
  High: '#ef5b65',
}

export const IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
]

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024



// export const API_BASE_URL = 'http://127.0.0.1:8000'

// export const ENDPOINTS = {
//   health: '/health',

//   authRegister: '/api/v1/auth/register',
//   authLogin: '/api/v1/auth/login',
//   authMe: '/api/v1/auth/me',
//   authUpdateProfile: '/api/v1/auth/profile',

//   predictionAnalyze: '/api/v1/prediction/analyze',

//   networkAnalyze: '/api/v1/network/analyze', // NEW

//   analyzeByUsername: (username) =>
//     `/api/v1/prediction/by-username/${encodeURIComponent(username)}/analyze`,

//   botDetectionByUsername: (username) =>
//     `/api/v1/prediction/bot-detection/${encodeURIComponent(username)}`,

//   engagementByUsername: (username) =>
//     `/api/v1/engagement/by-username/${encodeURIComponent(username)}/analyze`,
// }

// export const RISK_LEVELS = ['Low', 'Medium', 'High']

// export const RISK_COLORS = {
//   Low: '#16a37a',
//   Medium: '#e6a23c',
//   High: '#ef5b65',
// }

// export const IMAGE_TYPES = [
//   'image/jpeg',
//   'image/png',
//   'image/webp',
// ]

// export const MAX_IMAGE_BYTES = 5 * 1024 * 1024