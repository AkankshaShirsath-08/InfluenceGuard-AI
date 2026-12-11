
// import { useState, useEffect, useCallback } from 'react'

// import {
//   ResponsiveContainer,
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
// } from 'recharts'

// import {
//   Activity,
//   AlertTriangle,
//   FileText,
//   RefreshCw,
//   Lock,
//   Gauge,
//   X,
// } from 'lucide-react'

// import Donut from '../components/charts/Donut'
// import { dateLabel } from '../utils/result'
// import { getReports } from '../services/reportService'

// const AV = ['#3b82f6', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6']
// const RECENT_LIMIT = 5

// const CATEGORY_COLORS = {
//   Bot: '#ef4444',
//   Real: '#10b981',
//   Scam: '#f59e0b',
//   Spam: '#a855f7',
// }

// function getCategory(report) {
//   const prediction =
//     report.prediction ||
//     report.report_data?.prediction ||
//     {}

//   return (
//     report.predicted_class ||
//     prediction.predicted_category ||
//     report.account?.predicted_category ||
//     'Unknown'
//   )
// }

// function toRow(report, index) {
//   const confidence = Number(report.confidence_score)

//   return {
//     id: report.report_id ?? report.id ?? index,
//     account:
//       report.username ||
//       report.report_data?.username ||
//       report.account?.username ||
//       'Unknown',
//     category: getCategory(report),
//     confidence: Number.isFinite(confidence)
//       ? confidence
//       : null,
//     status: report.status || 'Completed',
//     at: report.created_at || null,
//   }
// }

// function getDateKey(value) {
//   if (!value) return ''

//   const date = new Date(value)

//   if (Number.isNaN(date.getTime())) return ''

//   const year = date.getFullYear()
//   const month = String(date.getMonth() + 1).padStart(2, '0')
//   const day = String(date.getDate()).padStart(2, '0')

//   return `${year}-${month}-${day}`
// }

// function getCategoryStatus(category) {
//   const statuses = {
//     Bot: ['Bot Detected', 'high'],
//     Scam: ['Scam Detected', 'high'],
//     Spam: ['Spam Detected', 'medium'],
//     Real: ['Real Account', 'low'],
//   }

//   return statuses[category] || ['Unknown', '']
// }

// export default function Dashboard({ onNavigate }) {
//   const [backendReports, setBackendReports] = useState([])
//   const [selectedCategory, setSelectedCategory] = useState(null)
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState('')

//   const fetchReports = useCallback(async () => {
//     try {
//       setError('')

//       const response = await getReports()

//       if (response?.success && Array.isArray(response.reports)) {
//         const sortedReports = [...response.reports].sort(
//           (a, b) =>
//             new Date(b.created_at || 0).getTime() -
//             new Date(a.created_at || 0).getTime()
//         )

//         setBackendReports(sortedReports.map(toRow))
//       } else {
//         setBackendReports([])
//         setError('Unable to load reports from the backend.')
//       }
//     } catch (err) {
//       console.error('DASHBOARD REPORTS ERROR:', err)

//       setError(
//         err.response?.data?.detail ||
//         err.message ||
//         'Unable to connect to the backend.'
//       )

//       setBackendReports([])
//     } finally {
//       setLoading(false)
//     }
//   }, [])

//   useEffect(() => {
//     fetchReports()

//     const handleFocus = () => fetchReports()
//     const handleReportsUpdated = () => fetchReports()

//     window.addEventListener('focus', handleFocus)
//     window.addEventListener('reportsUpdated', handleReportsUpdated)

//     return () => {
//       window.removeEventListener('focus', handleFocus)
//       window.removeEventListener('reportsUpdated', handleReportsUpdated)
//     }
//   }, [fetchReports])

//   const rows = backendReports

//   const checks = rows.length
//   const reports = rows.length

//   const suspicious = rows.filter((item) =>
//     ['Bot', 'Scam', 'Spam'].includes(item.category)
//   ).length

//   const validScores = rows
//     .map((item) => item.confidence)
//     .filter((score) => score !== null)

//   const averageConfidence = validScores.length
//     ? (
//         validScores.reduce((sum, score) => sum + score, 0) /
//         validScores.length
//       ).toFixed(2)
//     : null

//   const categories = {
//     Bot: rows.filter((item) => item.category === 'Bot').length,
//     Real: rows.filter((item) => item.category === 'Real').length,
//     Scam: rows.filter((item) => item.category === 'Scam').length,
//     Spam: rows.filter((item) => item.category === 'Spam').length,
//   }

//   const categoryTotal = Object.values(categories).reduce(
//     (sum, value) => sum + value,
//     0
//   )

//   const pct = (value) =>
//     categoryTotal
//       ? Math.round((value / categoryTotal) * 100)
//       : 0

//   const stats = [
//     {
//       label: 'Total Checks',
//       value: checks,
//       icon: Activity,
//       color: 'blue',
//       note: 'Analyses saved in MySQL',
//     },
//     {
//       label: 'Suspicious Found',
//       value: suspicious,
//       icon: AlertTriangle,
//       color: 'purple',
//       note: 'Bot, Scam and Spam predictions',
//     },
//     {
//       label: 'Average Model Confidence',
//       value:
//         averageConfidence !== null
//           ? `${averageConfidence}%`
//           : 'N/A',
//       icon: Gauge,
//       color: 'green',
//       note: 'Average prediction confidence',
//     },
//     {
//       label: 'Reports Saved',
//       value: reports,
//       icon: FileText,
//       color: 'pink',
//       note: 'Reports stored in MySQL',
//     },
//   ]

//   const recentHistory = rows.slice(0, RECENT_LIMIT)

//   const selectedAccounts = selectedCategory
//     ? rows.filter((item) => item.category === selectedCategory)
//     : []

//   const trend = (() => {
//     const days = []

//     for (let i = 6; i >= 0; i--) {
//       const date = new Date()
//       date.setHours(0, 0, 0, 0)
//       date.setDate(date.getDate() - i)

//       const key = getDateKey(date)

//       const dayReports = rows.filter(
//         (item) => getDateKey(item.at) === key
//       )

//       days.push({
//         name: dateLabel(key),
//         checks: dayReports.length,
//         suspicious: dayReports.filter((item) =>
//           ['Bot', 'Scam', 'Spam'].includes(item.category)
//         ).length,
//       })
//     }

//     return days
//   })()

//   const handleRefresh = () => {
//     setSelectedCategory(null)
//     fetchReports()
//   }

//   return (
//     <div className="page-stack">
//       <section className="stats-grid">
//         {stats.map((stat) => {
//           const Icon = stat.icon

//           return (
//             <div className={`stat-card ${stat.color}`} key={stat.label}>
//               <div className="stat-icon">
//                 <Icon size={20} />
//               </div>

//               <div>
//                 <span>{stat.label}</span>
//                 <h3>{stat.value.toLocaleString('en-IN')}</h3>
//                 <small>{stat.note}</small>
//               </div>
//             </div>
//           )
//         })}
//       </section>

//       {error && (
//         <div className="panel">
//           <p className="muted-text">
//             Dashboard data could not be loaded: {error}
//           </p>
//           <button className="view-all" onClick={handleRefresh}>
//             <RefreshCw size={13} />
//             Try Again
//           </button>
//         </div>
//       )}

//       <section className="dash-grid">
//         <div className="panel">
//           <div className="panel-heading">
//             <div>
//               <h3>Classification Overview</h3>
//               <p>Click a category to view analyzed accounts</p>
//             </div>
//           </div>

//           <div className="risk-row">
//             <Donut
//               size={150}
//               segments={[
//                 {
//                   value: categories.Bot,
//                   color: CATEGORY_COLORS.Bot,
//                   label: 'Bot',
//                 },
//                 {
//                   value: categories.Real,
//                   color: CATEGORY_COLORS.Real,
//                   label: 'Real',
//                 },
//                 {
//                   value: categories.Scam,
//                   color: CATEGORY_COLORS.Scam,
//                   label: 'Scam',
//                 },
//                 {
//                   value: categories.Spam,
//                   color: CATEGORY_COLORS.Spam,
//                   label: 'Spam',
//                 },
//               ]}
//               onSegmentClick={(segment) =>
//                 setSelectedCategory(segment.label)
//               }
//             >
//               <strong>{checks}</strong>
//               <span>Total Analyses</span>
//             </Donut>

//             <div className="legend">
//               {Object.entries(categories).map(([name, value]) => (
//                 <div key={name}>
//                   <span>
//                     <i
//                       style={{
//                         background: CATEGORY_COLORS[name],
//                       }}
//                     />
//                     {name}
//                   </span>
//                   <strong>{pct(value)}%</strong>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {selectedCategory && (
//             <div className="risk-details">
//               <div className="panel-heading">
//                 <div>
//                   <h3>{selectedCategory} Accounts</h3>
//                   <p>{selectedAccounts.length} account(s)</p>
//                 </div>

//                 <button
//                   className="view-all"
//                   onClick={() => setSelectedCategory(null)}
//                 >
//                   <X size={16} />
//                 </button>
//               </div>

//               {selectedAccounts.length > 0 ? (
//                 <div className="table-wrap">
//                   <table>
//                     <thead>
//                       <tr>
//                         <th>Account</th>
//                         <th>Confidence</th>
//                         <th>Date</th>
//                       </tr>
//                     </thead>

//                     <tbody>
//                       {selectedAccounts.map((item) => (
//                         <tr key={item.id}>
//                           <td>{item.account}</td>
//                           <td>
//                             {item.confidence !== null
//                               ? `${item.confidence.toFixed(2)}%`
//                               : 'N/A'}
//                           </td>
//                           <td>
//                             {item.at ? dateLabel(item.at) : '-'}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               ) : (
//                 <p className="muted-text">
//                   No accounts in this category.
//                 </p>
//               )}
//             </div>
//           )}
//         </div>

//         <div className="panel">
//           <div className="panel-heading">
//             <div>
//               <h3>Detection Trends</h3>
//               <p>Last 7 days</p>
//             </div>
//           </div>

//           <div className="chart-area">
//             {loading ? (
//               <p className="muted-text center-text">
//                 Loading analysis trends...
//               </p>
//             ) : checks === 0 ? (
//               <p className="muted-text center-text">
//                 Analyze an account to view trends.
//               </p>
//             ) : (
//               <ResponsiveContainer width="100%" height="100%">
//                 <LineChart data={trend}>
//                   <CartesianGrid
//                     stroke="#18234d"
//                     strokeDasharray="3 3"
//                     vertical={false}
//                   />

//                   <XAxis
//                     dataKey="name"
//                     stroke="#8d98c4"
//                     tickLine={false}
//                     axisLine={false}
//                     fontSize={11}
//                   />

//                   <YAxis
//                     allowDecimals={false}
//                     stroke="#8d98c4"
//                     tickLine={false}
//                     axisLine={false}
//                     fontSize={11}
//                   />

//                   <Tooltip />

//                   <Line
//                     type="monotone"
//                     dataKey="checks"
//                     name="Total Analyses"
//                     stroke="#3b82f6"
//                     strokeWidth={2}
//                   />

//                   <Line
//                     type="monotone"
//                     dataKey="suspicious"
//                     name="Suspicious Predictions"
//                     stroke="#a855f7"
//                     strokeWidth={2}
//                   />
//                 </LineChart>
//               </ResponsiveContainer>
//             )}
//           </div>
//         </div>
//       </section>

//       <section className="dash-grid">
//         <div className="panel">
//           <div className="panel-heading">
//             <div>
//               <h3>Recent Analysis</h3>
//             </div>

//             <div className="row-gap">
//               <button className="view-all" onClick={handleRefresh}>
//                 <RefreshCw size={13} />
//                 Refresh
//               </button>

//               <button
//                 className="view-all"
//                 onClick={() => onNavigate('reports')}
//               >
//                 View All
//               </button>
//             </div>
//           </div>

//           <div className="table-wrap">
//             <table>
//               <thead>
//                 <tr>
//                   <th>Account</th>
//                   <th>Prediction</th>
//                   <th>Status</th>
//                   <th>Date</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {recentHistory.map((item, index) => {
//                   const [txt, cls] = getCategoryStatus(item.category)

//                   return (
//                     <tr key={item.id}>
//                       <td>
//                         <span
//                           className="mini-av"
//                           style={{
//                             background: AV[index % AV.length],
//                           }}
//                         >
//                           {item.account[0]?.toUpperCase()}
//                         </span>
//                         {item.account}
//                       </td>

//                       <td>{item.category}</td>

//                       <td>
//                         <span className={`risk-badge ${cls}`}>
//                           {txt}
//                         </span>
//                       </td>

//                       <td>
//                         {item.at ? dateLabel(item.at) : '-'}
//                       </td>
//                     </tr>
//                   )
//                 })}

//                 {!loading && recentHistory.length === 0 && (
//                   <tr>
//                     <td colSpan="4" className="empty-row">
//                       No reports found. Analyze an account to get started.
//                     </td>
//                   </tr>
//                 )}

//                 {loading && (
//                   <tr>
//                     <td colSpan="4" className="empty-row">
//                       Loading reports from MySQL...
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         <div className="banner">
//           <div className="banner-shield">
//             <Lock size={46} />
//           </div>

//           <div>
//   <h3>Welcome to Your Safe Space!</h3>
//   <p>
//     Keep track of account activity, spot unusual patterns, and explore
//     what's happening behind the numbers.
//   </p>

//             <button
//               className="primary-btn small"
//               onClick={() => onNavigate('account')}
//             >
//               Analyze Account
//             </button>
//           </div>
//         </div>
//       </section>
//     </div>
//   )
// }




import { useState, useEffect, useCallback } from 'react'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import {
  Activity,
  AlertTriangle,
  FileText,
  RefreshCw,
  Lock,
  Gauge,
  X,
} from 'lucide-react'

import Donut from '../components/charts/Donut'
import { dateLabel } from '../utils/result'
import { getReports } from '../services/reportService'

const AV = ['#7c3aed', '#ec4899', '#22c55e', '#f59e0b', '#4f7cff']
const RECENT_LIMIT = 5

const CATEGORY_COLORS = {
  Bot: '#ef4444',
  Real: '#22c55e',
  Scam: '#f59e0b',
  Spam: '#a855f7',
}

function getCategory(report) {
  const prediction =
    report.prediction ||
    report.report_data?.prediction ||
    {}

  return (
    report.predicted_class ||
    prediction.predicted_category ||
    report.account?.predicted_category ||
    'Unknown'
  )
}

const KINDS = [
  { key: 'account', label: 'Account Analysis' },
  { key: 'bot', label: 'Bot Detection' },
  { key: 'engagement', label: 'Fake Engagement' },
  { key: 'network', label: 'Network Analysis' },
]

// Decide which feature produced the report (account / bot / engagement / network)
function getKind(report) {
  const text = [
    report.category,
    report.report_category,
    report.type,
    report.report_type,
    report.report_data?.report_type,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  if (text.includes('network')) return 'network'
  if (text.includes('engagement')) return 'engagement'
  if (text.includes('bot') || text.includes('detection')) return 'bot'
  return 'account'
}

function toRow(report, index) {
  const confidence = Number(report.confidence_score)

  return {
    id: report.report_id ?? report.id ?? index,
    account:
      report.account_username ||
      report.report_data?.account_username ||
      report.instagram_username ||
      report.target_username ||
      report.account?.username ||
      report.report_data?.username ||
      report.username ||
      report.account_id ||
      'Unknown',
    category: getCategory(report),
    kind: getKind(report),
    confidence: Number.isFinite(confidence)
      ? confidence
      : null,
    status: report.status || 'Completed',
    at: report.created_at || null,
  }
}

function getDateKey(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getCategoryStatus(category) {
  const statuses = {
    Bot: ['Bot Detected', 'high'],
    Scam: ['Scam Detected', 'high'],
    Fraud: ['Fraud Detected', 'high'],
    Spam: ['Spam Detected', 'medium'],
    Real: ['Real Account', 'low'],
  }

  return statuses[category] || ['Unknown', '']
}

export default function Dashboard({ onNavigate }) {
  const [backendReports, setBackendReports] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchReports = useCallback(async () => {
    try {
      setError('')

      const response = await getReports()

      if (response?.success && Array.isArray(response.reports)) {
        // DEBUG: open browser console (F12) to see the real field names of a report
        console.log('REPORT SAMPLE (first 3):', response.reports.slice(0, 3))

        const sortedReports = [...response.reports].sort(
          (a, b) =>
            new Date(b.created_at || 0).getTime() -
            new Date(a.created_at || 0).getTime()
        )

        setBackendReports(sortedReports.map(toRow))
      } else {
        setBackendReports([])
        setError('Unable to load reports from the backend.')
      }
    } catch (err) {
      console.error('DASHBOARD REPORTS ERROR:', err)

      setError(
        err.response?.data?.detail ||
        err.message ||
        'Unable to connect to the backend.'
      )

      setBackendReports([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchReports()

    const handleFocus = () => fetchReports()
    const handleReportsUpdated = () => fetchReports()

    window.addEventListener('focus', handleFocus)
    window.addEventListener('reportsUpdated', handleReportsUpdated)

    return () => {
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('reportsUpdated', handleReportsUpdated)
    }
  }, [fetchReports])

  const rows = backendReports

  const checks = rows.length
  const reports = rows.length

  const suspicious = rows.filter((item) =>
    ['Bot', 'Scam', 'Spam'].includes(item.category)
  ).length

  const validScores = rows
    .map((item) => item.confidence)
    .filter((score) => score !== null)

  const averageConfidence = validScores.length
    ? (
        validScores.reduce((sum, score) => sum + score, 0) /
        validScores.length
      ).toFixed(2)
    : null

  const categories = {
    Bot: rows.filter((item) => item.category === 'Bot').length,
    Real: rows.filter((item) => item.category === 'Real').length,
    Scam: rows.filter((item) => item.category === 'Scam').length,
    Spam: rows.filter((item) => item.category === 'Spam').length,
  }

  const categoryTotal = Object.values(categories).reduce(
    (sum, value) => sum + value,
    0
  )

  const pct = (value) =>
    categoryTotal
      ? Math.round((value / categoryTotal) * 100)
      : 0

  const stats = [
    {
      label: 'Total Checks',
      value: checks,
      icon: Activity,
      color: 'blue',
      note: 'Analyses saved in MySQL',
    },
    {
      label: 'Suspicious Found',
      value: suspicious,
      icon: AlertTriangle,
      color: 'purple',
      note: 'Bot, Scam and Spam predictions',
    },
    {
      label: 'Average Model Confidence',
      value:
        averageConfidence !== null
          ? `${averageConfidence}%`
          : 'N/A',
      icon: Gauge,
      color: 'green',
      note: 'Average prediction confidence',
    },
    {
      label: 'Reports Saved',
      value: reports,
      icon: FileText,
      color: 'pink',
      note: 'Reports stored in MySQL',
    },
  ]

  const recentHistory = rows.slice(0, RECENT_LIMIT)

  const selectedAccounts = selectedCategory
    ? rows.filter((item) => item.category === selectedCategory)
    : []

  const trend = (() => {
    const days = []

    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setHours(0, 0, 0, 0)
      date.setDate(date.getDate() - i)

      const key = getDateKey(date)

      const dayReports = rows.filter(
        (item) => getDateKey(item.at) === key
      )

      days.push({
        name: dateLabel(key),
        checks: dayReports.length,
        suspicious: dayReports.filter((item) =>
          ['Bot', 'Scam', 'Spam'].includes(item.category)
        ).length,
      })
    }

    return days
  })()

  const handleRefresh = () => {
    setSelectedCategory(null)
    fetchReports()
  }

  return (
    <div className="page-stack">
      <section className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div className={`stat-card ${stat.color}`} key={stat.label}>
              <div className="stat-icon">
                <Icon size={20} />
              </div>

              <div>
                <span>{stat.label}</span>
                <h3>{stat.value.toLocaleString('en-IN')}</h3>
                <small>{stat.note}</small>
              </div>
            </div>
          )
        })}
      </section>

      {error && (
        <div className="panel">
          <p className="muted-text">
            Dashboard data could not be loaded: {error}
          </p>
          <button className="view-all" onClick={handleRefresh}>
            <RefreshCw size={13} />
            Try Again
          </button>
        </div>
      )}

      <section className="dash-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Classification Overview</h3>
              <p>Click a category to view analyzed accounts</p>
            </div>
          </div>

          <div className="risk-row">
            <Donut
              size={150}
              segments={[
                { value: categories.Bot, color: CATEGORY_COLORS.Bot, label: 'Bot' },
                { value: categories.Real, color: CATEGORY_COLORS.Real, label: 'Real' },
                { value: categories.Scam, color: CATEGORY_COLORS.Scam, label: 'Scam' },
                { value: categories.Spam, color: CATEGORY_COLORS.Spam, label: 'Spam' },
              ]}
              onSegmentClick={(segment) =>
                setSelectedCategory(segment.label)
              }
            >
              <strong>{checks}</strong>
              <span>Total Analyses</span>
            </Donut>

            <div className="legend">
              {Object.entries(categories).map(([name, value]) => (
                <div key={name}>
                  <span>
                    <i style={{ background: CATEGORY_COLORS[name] }} />
                    {name}
                  </span>
                  <strong>{pct(value)}%</strong>
                </div>
              ))}
            </div>
          </div>

          {selectedCategory && (
            <div className="risk-details">
              <div className="panel-heading">
                <div>
                  <h3>{selectedCategory} Accounts</h3>
                  <p>{selectedAccounts.length} account(s)</p>
                </div>

                <button
                  className="view-all"
                  onClick={() => setSelectedCategory(null)}
                >
                  <X size={16} />
                </button>
              </div>

              {selectedAccounts.length > 0 ? (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Account</th>
                        <th>Confidence</th>
                        <th>Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {selectedAccounts.map((item) => (
                        <tr key={item.id}>
                          <td>{item.account}</td>
                          <td>
                            {item.confidence !== null
                              ? `${item.confidence.toFixed(2)}%`
                              : 'N/A'}
                          </td>
                          <td>
                            {item.at ? dateLabel(item.at) : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="muted-text">
                  No accounts in this category.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Detection Trends</h3>
              <p>Last 7 days</p>
            </div>
          </div>

          <div className="chart-area">
            {loading ? (
              <p className="muted-text center-text">
                Loading analysis trends...
              </p>
            ) : checks === 0 ? (
              <p className="muted-text center-text">
                Analyze an account to view trends.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid
                    stroke="#ece8fb"
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="name"
                    stroke="#8a87b0"
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                  />

                  <YAxis
                    allowDecimals={false}
                    stroke="#8a87b0"
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                  />

                  <Tooltip
                    contentStyle={{
                      background: '#fff',
                      border: '1px solid #ddd6f7',
                      borderRadius: 10,
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="checks"
                    name="Total Analyses"
                    stroke="#7c3aed"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="suspicious"
                    name="Suspicious Predictions"
                    stroke="#ec4899"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      <section className="dash-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Analysis</h3>
            </div>

            <div className="row-gap">
              <button className="view-all" onClick={handleRefresh}>
                <RefreshCw size={13} />
                Refresh
              </button>

              <button
                className="view-all"
                onClick={() => onNavigate('reports')}
              >
                View All
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Type</th>
                  <th>Prediction</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {recentHistory.map((item, index) => {
                  const [txt, cls] = getCategoryStatus(item.category)

                  return (
                    <tr key={item.id}>
                      <td>
                        <span
                          className="mini-av"
                          style={{ background: AV[index % AV.length] }}
                        >
                          {item.account[0]?.toUpperCase()}
                        </span>
                        {item.account}
                      </td>

                      <td>
                        <span className="chip">
                          {KINDS.find((k) => k.key === item.kind)?.label}
                        </span>
                      </td>

                      <td>{item.category}</td>

                      <td>
                        <span className={`risk-badge ${cls}`}>
                          {txt}
                        </span>
                      </td>

                      <td>
                        {item.at ? dateLabel(item.at) : '-'}
                      </td>
                    </tr>
                  )
                })}

                {!loading && recentHistory.length === 0 && (
                  <tr>
                    <td colSpan="5" className="empty-row">
                      No reports found. Analyze an account to get started.
                    </td>
                  </tr>
                )}

                {loading && (
                  <tr>
                    <td colSpan="5" className="empty-row">
                      Loading reports from MySQL...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="banner">
          <div className="banner-shield">
            <Lock size={46} />
          </div>

          <div>
            <h3>Welcome to Your Safe Space!</h3>
            <p>
              Keep track of account activity, spot unusual patterns, and explore
              what's happening behind the numbers.
            </p>

            <button
              className="primary-btn small"
              onClick={() => onNavigate('account')}
            >
              Analyze Account
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}