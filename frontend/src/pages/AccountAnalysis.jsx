
// import { useState } from 'react'

// import {
//   ResponsiveContainer,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   Cell,
// } from 'recharts'

// import {
//   Search,
//   Download,
//   Save,
//   AlertTriangle,
//   Check,
// } from 'lucide-react'

// import { analyzeAccountByUsername } from '../services/detectionService'
// import { formatCompact } from '../utils/formatters'
// import { useResults } from '../context/ResultsContext'

// const COLORS = {
//   Bot: '#ef4444',
//   Real: '#10b981',
//   Scam: '#f59e0b',
//   Spam: '#8b5cf6',
// }

// const normalizeUsername = (value) => {
//   return value
//     .trim()
//     .replace(/^https?:\/\/[^/]+\/?/i, '')
//     .replace(/[?#].*$/, '')
//     .replace(/^@+/, '')
//     .replace(/\/$/, '')
// }

// const downloadReport = (name, data) => {
//   const url = URL.createObjectURL(
//     new Blob([JSON.stringify(data, null, 2)], {
//       type: 'application/json',
//     })
//   )

//   const a = document.createElement('a')
//   a.href = url
//   a.download = name
//   a.click()

//   URL.revokeObjectURL(url)
// }

// export default function AccountAnalysis() {
//   const [username, setUsername] = useState('')
//   const [res, setRes] = useState(null)
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState('')
//   const [message, setMessage] = useState('')
//   const [saved, setSaved] = useState(false)

//   const { selectAccount } = useResults()

//   const run = async () => {
//     setError('')
//     setMessage('')
//     setRes(null)
//     setSaved(false)

//     const user = normalizeUsername(username)

//     if (!user) {
//       setError('Please enter a username.')
//       return
//     }

//     setLoading(true)

//     try {
//       const response = await analyzeAccountByUsername(user)

//       if (
//         !response?.success ||
//         !response?.account ||
//         !response?.result
//       ) {
//         throw new Error(
//           response?.message ||
//           'Invalid prediction response from backend.'
//         )
//       }

//       const account = response.account
//       const prediction = response.result
//       const scores = prediction.confidence_scores || {}

//       const bot = Number(scores.Bot ?? 0)
//       const real = Number(scores.Real ?? 0)
//       const scam = Number(scores.Scam ?? 0)
//       const spam = Number(scores.Spam ?? 0)

//       const confidenceScores = {
//         Bot: bot,
//         Real: real,
//         Scam: scam,
//         Spam: spam,
//       }

//       const predictedCategory =
//         prediction.predicted_category || 'Unknown'

//       const modelConfidence = Math.max(
//         ...Object.values(confidenceScores)
//       )

//       // Read Risk Assessment directly from backend response
//       const riskAssessment = response.risk_assessment ?? null

//       setRes({
//         account,
//         prediction,
//         scores: confidenceScores,
//         modelConfidence,
//         riskAssessment,
//         reportId: response.report_id ?? null,
//         analysisId: response.analysis_id ?? null,
//       })

//       // Share analyzed account with other detection modules
//       selectAccount({
//         ...account,
//         username: account.username || user,
//         predictedCategory,
//         analysisId: response.analysis_id ?? null,
//         reportId: response.report_id ?? null,
//       })

//       // Backend automatically saves account, analysis and report
//       setSaved(true)

//       setMessage(
//         'Analysis completed. Account saved successfully and shared with other detection modules.'
//       )

//       window.dispatchEvent(new Event('reportsUpdated'))

//     } catch (err) {
//       console.error('ACCOUNT ANALYSIS ERROR:', err)

//       setError(
//         err.response?.data?.detail ||
//         err.message ||
//         'Account analysis failed.'
//       )
//     } finally {
//       setLoading(false)
//     }
//   }

//   const bars = res
//     ? Object.entries(res.scores).map(([name, value]) => ({
//         name,
//         value,
//         color: COLORS[name],
//       }))
//     : []

//   const category = res?.prediction?.predicted_category

//   const riskScore = Number(
//     res?.riskAssessment?.overall_risk_score
//   )

//   const riskClassification =
//     res?.riskAssessment?.risk_classification

//   const riskReason = res?.riskAssessment?.reason

//   const riskAvailable =
//     res?.riskAssessment &&
//     Number.isFinite(riskScore) &&
//     riskClassification

//   return (
//     <div className="page-stack">

//       {/* Username Search */}
//       <section className="panel">
//         <label className="fld">
//           <span>Enter Username / Profile Link</span>
//         </label>

//         <div className="search-row">
//           <div className="search-input">
//             <Search size={16} />

//             <input
//               placeholder="@its_tanvi_410"
//               value={username}
//               onChange={(e) => setUsername(e.target.value)}
//               onKeyDown={(e) =>
//                 e.key === 'Enter' && !loading && run()
//               }
//             />
//           </div>

//           <button
//             className="primary-btn small"
//             onClick={run}
//             disabled={loading}
//           >
//             {loading ? 'Analyzing...' : 'Analyze Account'}
//           </button>
//         </div>

//         {message && (
//           <div className="info-line">
//             {message}
//           </div>
//         )}

//         {error && (
//           <div className="form-error">
//             {error}
//           </div>
//         )}

       
//       </section>

//       {res && (
//         <>

//           {/* Account Information */}
//           <section className="acc-grid">

//             <div className="panel profile-card">
//               <div className="avatar-lg">
//                 {res.account.username?.[0]?.toUpperCase() || 'U'}
//               </div>

//               <h3>@{res.account.username}</h3>

//               <span className="tag">
//                 {category} Account
//               </span>

//               <ul className="kv-list">
//                 <li>
//                   <span>Followers</span>
//                   <b>
//                     {formatCompact(
//                       Number(res.account.followers) || 0
//                     )}
//                   </b>
//                 </li>

//                 <li>
//                   <span>Following</span>
//                   <b>
//                     {formatCompact(
//                       Number(res.account.following) || 0
//                     )}
//                   </b>
//                 </li>

//                 <li>
//                   <span>Posts</span>
//                   <b>
//                     {formatCompact(
//                       Number(res.account.posts) || 0
//                     )}
//                   </b>
//                 </li>

//                 <li>
//                   <span>Mutual Friends</span>
//                   <b>
//                     {formatCompact(
//                       Number(res.account.mutual_friends) || 0
//                     )}
//                   </b>
//                 </li>

//                 <li>
//                   <span>Bio</span>
//                   <b>
//                     {res.account.bio || 'Not available'}
//                   </b>
//                 </li>

//                 <li>
//                   <span>External Link</span>
//                   <b>
//                     {res.account.external_link || 'Not available'}
//                   </b>
//                 </li>
//               </ul>
//             </div>

//             {/* Analysis Status */}
//             <div className="panel gauge-card">
//               <div className="avatar-lg">
//                 <Check size={30} />
//               </div>

//               <h3>Analysis Completed</h3>

//               <div className="mini-stats">
//                 <div>
//                   <span>Predicted Category</span>
//                   <strong>{category}</strong>
//                 </div>

//                 <div>
//                   <span>Model Confidence</span>
//                   <strong>
//                     {res.modelConfidence.toFixed(2)}%
//                   </strong>
//                 </div>

//                 <div>
//                   <span>Report Status</span>
//                   <strong className="txt-low">
//                     Saved
//                   </strong>
//                 </div>
//               </div>

//               <p className="muted-text">
//                 Classification confidence is not an independent
//                 risk score.
//               </p>
//             </div>

//             {/* Model Prediction */}
//             <div className="panel">
//               <h3>Model Prediction</h3>

//               <div className="mini-stats">
//                 <div>
//                   <span>Predicted Category</span>
//                   <strong>{category}</strong>
//                 </div>

//                 <div>
//                   <span>Confidence</span>
//                   <strong>
//                     {res.modelConfidence.toFixed(2)}%
//                   </strong>
//                 </div>

//                 <div>
//                   <span>Analysis ID</span>
//                   <strong>
//                     {res.analysisId ?? 'Saved'}
//                   </strong>
//                 </div>

//                 <div>
//                   <span>Report ID</span>
//                   <strong>
//                     {res.reportId ?? 'Saved'}
//                   </strong>
//                 </div>
//               </div>

//               {category !== 'Real' && (
//                 <div className="alert-line">
//                   <AlertTriangle size={14} />
//                   The model classified this account as {category}.
//                 </div>
//               )}
//             </div>

//           </section>

//           {/* Risk Assessment - Backend Data */}
//           <section className="panel">
//             <div className="panel-heading">
//               <div>
//                 <h3>Risk Assessment</h3>
//                 <p className="muted-text">
//                   Risk assessment returned by the backend
//                 </p>
//               </div>
//             </div>

//             {riskAvailable ? (
//               <>
//                 <div className="mini-stats">

//                   <div>
//                     <span>Overall Risk Score</span>
//                     <strong>
//                       {riskScore.toFixed(2)}
//                     </strong>
//                   </div>

//                   <div>
//                     <span>Risk Classification</span>
//                     <strong
//                       className={
//                         riskClassification === 'Low'
//                           ? 'txt-low'
//                           : ''
//                       }
//                     >
//                       {riskClassification}
//                     </strong>
//                   </div>

//                 </div>

//                 {riskReason && (
//                   <p className="muted-text">
//                     {riskReason}
//                   </p>
//                 )}
//               </>
//             ) : (
//               <p className="muted-text">
//                 Risk assessment is not available in the backend response.
//               </p>
//             )}
//           </section>

//           {/* ML Results and Prediction Chart */}
//           <section className="dash-grid">

//             <div className="panel">
//               <div className="panel-heading">
//                 <div>
//                   <h3>ML Classification Results</h3>
//                 </div>
//               </div>

//               <ul className="result-list">
//                 {Object.entries(res.scores).map(([name, score]) => (
//                   <li key={name}>
//                     <span>
//                       <Check size={14} />
//                       {name}
//                     </span>

//                     <span className="risk-badge">
//                       {score.toFixed(2)}%
//                     </span>
//                   </li>
//                 ))}
//               </ul>

//               <p className="muted-text">
//                 These percentages represent the model's confidence
//                 for each predicted category. They are not separate
//                 detection-module results.
//               </p>
//             </div>

//             <div className="panel">
//               <div className="panel-heading">
//                 <div>
//                   <h3>Prediction Summary</h3>
//                 </div>

//                 <div className="row-gap">
//                   <button
//                     className="view-all"
//                     onClick={() =>
//                       downloadReport(
//                         `analysis-${res.account.username}.json`,
//                         res
//                       )
//                     }
//                   >
//                     <Download size={13} />
//                     Download Report
//                   </button>

//                   <button
//                     className="primary-btn small"
//                     disabled={!saved}
//                   >
//                     <Save size={13} />
//                     {saved ? 'Saved to MySQL' : 'Not Saved'}
//                   </button>
//                 </div>
//               </div>

//               <div className="chart-area short">
//                 <ResponsiveContainer width="100%" height="100%">
//                   <BarChart
//                     data={bars}
//                     margin={{
//                       top: 8,
//                       right: 8,
//                       left: -24,
//                       bottom: 0,
//                     }}
//                   >
//                     <XAxis
//                       dataKey="name"
//                       stroke="#8d98c4"
//                       tickLine={false}
//                       axisLine={false}
//                       fontSize={11}
//                     />

//                     <YAxis
//                       domain={[0, 100]}
//                       stroke="#8d98c4"
//                       tickLine={false}
//                       axisLine={false}
//                       fontSize={11}
//                     />

//                     <Tooltip
//                       formatter={(value) => [
//                         `${Number(value).toFixed(2)}%`,
//                         'Confidence',
//                       ]}
//                       contentStyle={{
//                         background: '#0d1638',
//                         border: '1px solid #223067',
//                         borderRadius: 8,
//                       }}
//                     />

//                     <Bar
//                       dataKey="value"
//                       name="Confidence"
//                       radius={[5, 5, 0, 0]}
//                     >
//                       {bars.map((bar) => (
//                         <Cell
//                           key={bar.name}
//                           fill={bar.color}
//                         />
//                       ))}
//                     </Bar>
//                   </BarChart>
//                 </ResponsiveContainer>
//               </div>
//             </div>

//           </section>

//         </>
//       )}
//     </div>
//   )
// }




import { useState } from 'react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts'

import {
  Search,
  Download,
  Save,
  AlertTriangle,
  Check,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react'

import { analyzeAccountByUsername } from '../services/detectionService'
import { formatCompact } from '../utils/formatters'
import { useResults } from '../context/ResultsContext'

const COLORS = {
  Bot: '#ef4444',
  Real: '#22c55e',
  Scam: '#f59e0b',
  Spam: '#8b5cf6',
}

const normalizeUsername = (value) => {
  return value
    .trim()
    .replace(/^https?:\/\/[^/]+\/?/i, '')
    .replace(/[?#].*$/, '')
    .replace(/^@+/, '')
    .replace(/\/$/, '')
}

const downloadReport = (name, data) => {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    })
  )

  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()

  URL.revokeObjectURL(url)
}

export default function AccountAnalysis() {
  const [username, setUsername] = useState('')
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saved, setSaved] = useState(false)

  const { selectAccount } = useResults()

  const run = async () => {
    setError('')
    setMessage('')
    setRes(null)
    setSaved(false)

    const user = normalizeUsername(username)

    if (!user) {
      setError('Please enter a username.')
      return
    }

    setLoading(true)

    try {
      const response = await analyzeAccountByUsername(user)

      if (
        !response?.success ||
        !response?.account ||
        !response?.result
      ) {
        throw new Error(
          response?.message ||
          'Invalid prediction response from backend.'
        )
      }

      const account = response.account
      const prediction = response.result
      const scores = prediction.confidence_scores || {}

      const bot = Number(scores.Bot ?? 0)
      const real = Number(scores.Real ?? 0)
      const scam = Number(scores.Scam ?? 0)
      const spam = Number(scores.Spam ?? 0)

      const confidenceScores = {
        Bot: bot,
        Real: real,
        Scam: scam,
        Spam: spam,
      }

      const predictedCategory =
        prediction.predicted_category || 'Unknown'

      const modelConfidence = Math.max(
        ...Object.values(confidenceScores)
      )

      // Read Risk Assessment directly from backend response
      const riskAssessment = response.risk_assessment ?? null

      setRes({
        account,
        prediction,
        scores: confidenceScores,
        modelConfidence,
        riskAssessment,
        reportId: response.report_id ?? null,
        analysisId: response.analysis_id ?? null,
      })

      // Share analyzed account with other detection modules
      selectAccount({
        ...account,
        username: account.username || user,
        predictedCategory,
        analysisId: response.analysis_id ?? null,
        reportId: response.report_id ?? null,
      })

      // Backend automatically saves account, analysis and report
      setSaved(true)

      setMessage(
        'Analysis completed. Account saved successfully and shared with other detection modules.'
      )

      window.dispatchEvent(new Event('reportsUpdated'))

    } catch (err) {
      console.error('ACCOUNT ANALYSIS ERROR:', err)

      setError(
        err.response?.data?.detail ||
        err.message ||
        'Account analysis failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  const bars = res
    ? Object.entries(res.scores).map(([name, value]) => ({
        name,
        value,
        color: COLORS[name],
      }))
    : []

  const category = res?.prediction?.predicted_category
  const isSafe = category === 'Real'

  // Category with the highest confidence (highlighted in the results list)
  const topName = res
    ? Object.entries(res.scores).sort((a, b) => b[1] - a[1])[0]?.[0]
    : null

  const riskScore = Number(
    res?.riskAssessment?.overall_risk_score
  )

  const riskClassification =
    res?.riskAssessment?.risk_classification

  const riskReason = res?.riskAssessment?.reason

  const riskAvailable =
    res?.riskAssessment &&
    Number.isFinite(riskScore) &&
    riskClassification

  const riskClass = String(riskClassification || '').toLowerCase()
  const riskTextClass = riskClass.includes('high')
    ? 'txt-high'
    : riskClass.includes('medium')
      ? 'txt-medium'
      : 'txt-low'

  return (
    <div className="page-stack">

      {/* Username Search */}
      <section className="panel">
        <label className="fld search-label">
          <span>Enter Username / Profile Link</span>
        </label>

        <div className="search-row">
          <div className="search-input">
            <Search size={16} />

            <input
              placeholder="@its_tanvi_410"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) =>
                e.key === 'Enter' && !loading && run()
              }
            />
          </div>

          <button
            className="primary-btn small"
            onClick={run}
            disabled={loading}
          >
            {loading ? 'Analyzing...' : 'Analyze Account'}
          </button>
        </div>

        {message && (
          <div className="info-line">
            {message}
          </div>
        )}

        {error && (
          <div className="form-error">
            {error}
          </div>
        )}
      </section>

      {res && (
        <>

          {/* Account Information */}
          <section className="acc-grid">

            <div className="panel profile-card">
              <div className="avatar-lg">
                {res.account.username?.[0]?.toUpperCase() || 'U'}
              </div>

              <h3>@{res.account.username}</h3>

              <span className="tag">
                {category} Account
              </span>

              <ul className="kv-list">
                <li>
                  <span>Followers</span>
                  <b>
                    {formatCompact(
                      Number(res.account.followers) || 0
                    )}
                  </b>
                </li>

                <li>
                  <span>Following</span>
                  <b>
                    {formatCompact(
                      Number(res.account.following) || 0
                    )}
                  </b>
                </li>

                <li>
                  <span>Posts</span>
                  <b>
                    {formatCompact(
                      Number(res.account.posts) || 0
                    )}
                  </b>
                </li>

                <li>
                  <span>Mutual Friends</span>
                  <b>
                    {formatCompact(
                      Number(res.account.mutual_friends) || 0
                    )}
                  </b>
                </li>

                <li>
                  <span>Bio</span>
                  <b>
                    {res.account.bio || 'Not available'}
                  </b>
                </li>

                <li>
                  <span>External Link</span>
                  <b>
                    {res.account.external_link || 'Not available'}
                  </b>
                </li>
              </ul>
            </div>

            {/* Analysis Status */}
            <div className="panel gauge-card">
              <div className={`avatar-lg ${isSafe ? 'safe' : 'danger'}`}>
                {isSafe ? <ShieldCheck size={32} /> : <ShieldAlert size={32} />}
              </div>

              <h3>Analysis Completed</h3>

              <div className="mini-stats three">
                <div>
                  <span>Predicted Category</span>
                  <strong style={{ color: COLORS[category] }}>{category}</strong>
                </div>

                <div>
                  <span>Model Confidence</span>
                  <strong>
                    {res.modelConfidence.toFixed(2)}%
                  </strong>
                </div>

                <div>
                  <span>Report Status</span>
                  <strong className="txt-low">
                    Saved
                  </strong>
                </div>
              </div> 

              <p className="muted-text">
                Classification confidence is not an independent
                risk score.
              </p>
            </div>

            {/* Model Prediction */}
            <div className="panel">
              <h3>Model Prediction</h3>

              <div className="mini-stats">
                <div>
                  <span>Predicted Category</span>
                  <strong>{category}</strong>
                </div>

                <div>
                  <span>Confidence</span>
                  <strong>
                    {res.modelConfidence.toFixed(2)}%
                  </strong>
                </div>

                <div>
                  <span>Analysis ID</span>
                  <strong>
                    {res.analysisId ?? 'Saved'}
                  </strong>
                </div>

                <div>
                  <span>Report ID</span>
                  <strong>
                    {res.reportId ?? 'Saved'}
                  </strong>
                </div>
              </div>

              {!isSafe ? (
                <div className="alert-line">
                  <AlertTriangle size={14} />
                  The model classified this account as {category}.
                </div>
              ) : (
                <div className="ok-banner">
                  <Check size={14} />
                  The model classified this account as Real.
                </div>
              )}
            </div>

          </section>

          {/* Risk Assessment - Backend Data */}
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Risk Assessment</h3>
                <p className="muted-text">
                  Risk assessment returned by the backend
                </p>
              </div>
            </div>

            {riskAvailable ? (
              <>
                <div className="mini-stats two">

                  <div>
                    <span>Overall Risk Score</span>
                    <strong className={riskTextClass}>
                      {riskScore.toFixed(2)}
                    </strong>
                  </div>

                  <div>
                    <span>Risk Classification</span>
                    <strong className={riskTextClass}>
                      {riskClassification}
                    </strong>
                  </div>

                </div>

                {riskReason && (
                  <p className="muted-text">
                    {riskReason}
                  </p>
                )}
              </>
            ) : (
              <p className="muted-text">
                Risk assessment is not available in the backend response.
              </p>
            )}
          </section>

          {/* ML Results and Prediction Chart */}
          <section className="dash-grid">

            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>ML Classification Results</h3>
                </div>
              </div>

              <ul className="result-list">
                {Object.entries(res.scores).map(([name, score]) => {
                  const isTop = name === topName
                  const isZero = score <= 0

                  return (
                    <li key={name} className={isTop ? 'is-top' : isZero ? 'is-zero' : ''}>
                      <span style={isTop ? { color: COLORS[name], fontWeight: 700 } : undefined}>
                        {isTop ? (
                          name === 'Real' ? <Check size={14} style={{ color: COLORS[name] }} /> : <AlertTriangle size={14} style={{ color: COLORS[name] }} />
                        ) : (
                          <i className="dot" />
                        )}
                        {name}
                      </span>

                      <span
                        className="risk-badge score-badge"
                        style={
                          isTop
                            ? { background: `${COLORS[name]}22`, color: COLORS[name] }
                            : undefined
                        }
                      >
                        {score.toFixed(2)}%
                      </span>
                    </li>
                  )
                })}
              </ul>

              <p className="muted-text">
                These percentages represent the model's confidence
                for each predicted category. They are not separate
                detection-module results.
              </p>
            </div>

            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Prediction Summary</h3>
                </div>

                <div className="row-gap">
                  <button
                    className="view-all"
                    onClick={() =>
                      downloadReport(
                        `analysis-${res.account.username}.json`,
                        res
                      )
                    }
                  >
                    <Download size={13} />
                    Download Report
                  </button>

                  <button
                    className="primary-btn small"
                    disabled={!saved}
                  >
                    <Save size={13} />
                    {saved ? 'Saved to MySQL' : 'Not Saved'}
                  </button>
                </div>
              </div>

              <div className="chart-area short">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={bars}
                    margin={{
                      top: 8,
                      right: 8,
                      left: -24,
                      bottom: 0,
                    }}
                  >
                    <XAxis
                      dataKey="name"
                      stroke="#8a87b0"
                      tickLine={false}
                      axisLine={false}
                      fontSize={11}
                    />

                    <YAxis
                      domain={[0, 100]}
                      stroke="#8a87b0"
                      tickLine={false}
                      axisLine={false}
                      fontSize={11}
                    />

                    <Tooltip
                      formatter={(value) => [
                        `${Number(value).toFixed(2)}%`,
                        'Confidence',
                      ]}
                      contentStyle={{
                        background: '#fff',
                        border: '1px solid #ddd6f7',
                        borderRadius: 10,
                      }}
                    />

                    <Bar
                      dataKey="value"
                      name="Confidence"
                      radius={[6, 6, 0, 0]}
                    >
                      {bars.map((bar) => (
                        <Cell
                          key={bar.name}
                          fill={bar.color}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </section>

        </>
      )}
    </div>
  )
}