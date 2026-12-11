import { API_BASE_URL } from '../utils/constants'

// Sets a new password for the given email.
// Backend endpoint needed:  POST /api/v1/auth/reset-password
export const resetPasswordByEmail = async (email, newPassword, confirmPassword) => {
  let res

  try {
    res = await fetch(`${API_BASE_URL}/api/v1/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        new_password: newPassword,
        confirm_password: confirmPassword,
      }),
    })
  } catch {
    throw new Error('Cannot reach the server. Please check your connection.')
  }

  let data = {}

  try {
    data = await res.json()
  } catch {
    data = {}
  }

  if (!res.ok) {
    if (res.status === 404 && !data?.detail) {
      throw new Error('Password reset is not available on the server yet.')
    }

    if (res.status === 405) {
      throw new Error('Password reset is not available on the server yet.')
    }

    const detail = data?.detail

    throw new Error(
      typeof detail === 'string'
        ? detail
        : detail?.[0]?.msg || 'Unable to reset password. Please try again.'
    )
  }

  return data
}