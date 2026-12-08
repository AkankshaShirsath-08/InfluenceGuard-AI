


// import { createContext, useContext, useState } from 'react'

// const AuthContext = createContext(null)

// const DEFAULT_USER = {
//   name: 'Akanksha Shirsath',
//   email: 'admin@influenceguard.ai',
//   role: 'Analyst',
// }

// export function AuthProvider({ children }) {
//   const [user, setUser] = useState(() => {
//     try {
//       const savedUser = localStorage.getItem('user')
//       return savedUser ? JSON.parse(savedUser) : null
//     } catch {
//       return null
//     }
//   })

//   const [loading] = useState(false)

//   const login = (userData, accessToken) => {
//     setUser(userData)
//     localStorage.setItem('user', JSON.stringify(userData))

//     if (accessToken) {
//       localStorage.setItem('token', accessToken)
//     }
//   }

//   const logout = () => {
//     localStorage.removeItem('user')
//     localStorage.removeItem('token')
//     setUser(null)
//     window.location.hash = '/login'
//   }

//   const updateUserProfile = async (profileData) => {
//     const updatedUser = { ...user, ...profileData }
//     setUser(updatedUser)
//     localStorage.setItem('user', JSON.stringify(updatedUser))
//     return updatedUser
//   }

//   return (
//     <AuthContext.Provider
//       value={{ user, login, logout, loading, updateUserProfile }}
//     >
//       {children}
//     </AuthContext.Provider>
//   )
// }

// export const useAuth = () => useContext(AuthContext)



import { createContext, useContext, useState } from 'react'
import { updateProfile } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user')
      return savedUser ? JSON.parse(savedUser) : null
    } catch {
      return null
    }
  })

  const [loading] = useState(false)

  const login = (userData, accessToken) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))

    if (accessToken) {
      localStorage.setItem('token', accessToken)
    }
  }

  const logout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    setUser(null)
    window.location.hash = '/login'
  }

  // Saves profile in the backend (MySQL) and then updates local state
  const updateUserProfile = async (profileData) => {
    const token = localStorage.getItem('token')
    const updatedUser = await updateProfile(profileData, token)

    setUser(updatedUser)
    localStorage.setItem('user', JSON.stringify(updatedUser))

    return updatedUser
  }

  return (
    <AuthContext.Provider
      value={{ user, login, logout, loading, updateUserProfile }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
