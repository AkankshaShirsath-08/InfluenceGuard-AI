
import axios from 'axios'
import { API_BASE_URL } from '../utils/constants'

const API = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Common error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(
        new Error('Backend request timed out. Please try again.')
      )
    }

    if (!error.response) {
      return Promise.reject(
        new Error(
          `Cannot connect to new backend at ${API_BASE_URL}. Please check whether the server is running.`
        )
      )
    }

    const status = error.response.status
    const detail = error.response.data?.detail

    return Promise.reject(
      new Error(
        typeof detail === 'string'
          ? `${detail} (HTTP ${status})`
          : `Backend request failed (HTTP ${status})`
      )
    )
  }
)

export default API
