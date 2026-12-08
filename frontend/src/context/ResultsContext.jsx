
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from 'react'

const ResultsContext = createContext(null)

const DEFAULT_PROFILE = {
  name: 'Akanksha Shirsath',
  email: 'admin@influenceguard.ai',
  role: 'Admin',
}

// Safe localStorage loader
const loadStorage = (key, fallback = []) => {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch {
    return fallback
  }
}

// Load profile
const loadProfile = () => {
  try {
    return {
      ...DEFAULT_PROFILE,
      ...JSON.parse(localStorage.getItem('ig_profile') || '{}'),
    }
  } catch {
    return DEFAULT_PROFILE
  }
}

export function ResultsProvider({ children }) {

  const [latest, setLatest] = useState(() =>
    loadStorage('ig_latest', {})
  )

  const [reports, setReports] = useState(() =>
    loadStorage('ig_reports', [])
  )

  const [history, setHistory] = useState(() =>
    loadStorage('ig_history', [])
  )

  const [profile, setProfileState] = useState(loadProfile)

  // Selected account shared between detection pages
  const [selectedAccount, setSelectedAccount] = useState(() =>
    loadStorage('ig_selected_account', null)
  )

  // Persist latest analysis
  useEffect(() => {
    try {
      localStorage.setItem('ig_latest', JSON.stringify(latest))
    } catch (error) {
      console.error('Failed to save latest results:', error)
    }
  }, [latest])

  // Persist reports
  useEffect(() => {
    try {
      localStorage.setItem('ig_reports', JSON.stringify(reports))
    } catch (error) {
      console.error('Failed to save reports:', error)
    }
  }, [reports])

  // Persist analysis history
  useEffect(() => {
    try {
      localStorage.setItem('ig_history', JSON.stringify(history))
    } catch (error) {
      console.error('Failed to save history:', error)
    }
  }, [history])

  // Persist selected account
  useEffect(() => {
    try {
      if (selectedAccount) {
        localStorage.setItem(
          'ig_selected_account',
          JSON.stringify(selectedAccount)
        )
      } else {
        localStorage.removeItem('ig_selected_account')
      }
    } catch (error) {
      console.error('Failed to save selected account:', error)
    }
  }, [selectedAccount])

  // Save latest result
  const saveResult = useCallback((key, data) => {
    setLatest((previous) => ({
      ...previous,
      [key]: {
        data,
        at: new Date().toISOString(),
      },
    }))
  }, [])

  // Select account for other detection modules
  const selectAccount = useCallback((account) => {
    if (!account?.username) return

    setSelectedAccount({
      ...account,
      username: account.username.trim().replace(/^@/, ''),
      selectedAt: new Date().toISOString(),
    })
  }, [])

  // Clear selected account
  const clearSelectedAccount = useCallback(() => {
    setSelectedAccount(null)
  }, [])

  // Add report
  const addReport = useCallback(
    (request, response, type = 'Full Analysis') => {
      const report = {
        id: Date.now(),
        at: new Date().toISOString(),
        type,
        request,
        response,
      }

      setReports((previous) => [report, ...previous])
    },
    []
  )

  // Add analysis to dashboard history
  const logAnalysis = useCallback((entry) => {
    const analysis = {
      id: `${Date.now()}-${Math.random()}`,
      at: new Date().toISOString(),
      ...entry,
    }

    setHistory((previous) => [analysis, ...previous])
  }, [])

  // Update profile
  const setProfile = useCallback((newProfile) => {
    setProfileState(newProfile)

    try {
      localStorage.setItem(
        'ig_profile',
        JSON.stringify(newProfile)
      )
    } catch (error) {
      console.error('Failed to save profile:', error)
    }
  }, [])

  return (
    <ResultsContext.Provider
      value={{
        latest,
        saveResult,
        reports,
        addReport,
        history,
        logAnalysis,
        profile,
        setProfile,

        // Shared selected account
        selectedAccount,
        selectAccount,
        clearSelectedAccount,
      }}
    >
      {children}
    </ResultsContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useResults = () => useContext(ResultsContext)
