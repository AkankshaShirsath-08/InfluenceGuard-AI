
// import { useState, useEffect } from 'react'
// import { Heart, Check, ShieldCheck, AlertTriangle } from 'lucide-react'

// import { analyzeEngagementByUsername } from '../services/detectionService'
// import { useResults } from '../context/ResultsContext'

// const STATUS = {
//   Fraud: 'Fake Engagement',
//   'Non-Fraud': 'Authentic Engagement',
// }

// const getErrorMessage = (err) => {
//   const detail = err?.response?.data?.detail

//   if (typeof detail === 'string') return detail

//   if (Array.isArray(detail)) {
//     return detail.map((item) => item.msg).join(', ')
//   }

//   if (typeof detail === 'object' && detail !== null) {
//     return detail.message || JSON.stringify(detail)
//   }

//   return err?.message || 'Unable to analyze engagement.'
// }

// export default function FakeEngagement() {
//   const {
//     history = [],
//     logAnalysis,
//     saveResult,
//     selectedAccount,
//   } = useResults()

//   const [username, setUsername] = useState('')
//   const [result, setResult] = useState(null)
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState('')
//   const [tab, setTab] = useState('engagement')

//   // Automatically fill username from Account Analysis
//   useEffect(() => {
//     if (!selectedAccount?.username) return

//     setUsername(
//       String(selectedAccount.username)
//         .trim()
//         .replace(/^@/, '')
//     )

//     setResult(null)
//     setError('')
//   }, [selectedAccount])

//   // Username input
//   const handleUsernameChange = (e) => {
//     setUsername(e.target.value)
//     setResult(null)
//     setError('')
//   }

//   // BON Engagement Detection
//   const handleAnalyze = async () => {
//     setError('')
//     setResult(null)

//     const cleanUsername = username.trim().replace(/^@/, '')

//     if (!cleanUsername) {
//       setError('Please enter a username.')
//       return
//     }

//     setLoading(true)

//     try {
//       const response =
//         await analyzeEngagementByUsername(cleanUsername)

//       const prediction = response?.engagement_prediction

//       if (
//         !response?.success ||
//         !prediction ||
//         !['Fraud', 'Non-Fraud'].includes(prediction.predicted_class)
//       ) {
//         throw new Error('Invalid engagement prediction received from backend.')
//       }

//       setResult(response)
//       saveResult('fakeEngagement', response)

//       const fraudProbability = Number(prediction.fraud_probability)

//       if (!Number.isFinite(fraudProbability)) {
//         throw new Error('Invalid fraud probability received from backend.')
//       }

//       const level =
//         prediction.predicted_class === 'Fraud' ? 'High' : 'Low'

//       logAnalysis({
//         account: cleanUsername,
//         kind: 'Engagement',
//         score: fraudProbability,
//         level,
//         flagged: prediction.is_fraud === true,
//       })

//     } catch (err) {
//       console.error('BON engagement analysis failed:', err)
//       setError(getErrorMessage(err))
//     } finally {
//       setLoading(false)
//     }
//   }

//   // Backend response sections
//   const account = result?.account
//   const demoDataset = result?.demo_dataset
//   const prediction = result?.engagement_prediction

//   const isFraud = prediction?.predicted_class === 'Fraud'

//   // Recent analysis
//   const rows = (
//     Array.isArray(history) ? history : []
//   )
//     .filter((item) => item?.kind === 'Engagement')
//     .slice(0, 5)

//   return (
//     <div className="page-stack">

//       {/* Main Engagement Analysis */}
//       <section className="dash-grid">

//         <div className="panel">

//           <div className="hero small-hero">
//             <div className="hero-icon pink">
//               <Heart size={30} />
//             </div>

//             <div>
//               <h3>Fake Engagement</h3>
//               <p>
//                 Analyze engagement quality.
//               </p>
//             </div>
//           </div>

//           <div className="form-grid">
//             <label className="fld full">
//               <span>Instagram Username</span>

//               <input
//                 type="text"
//                 value={username}
//                 onChange={handleUsernameChange}
//                 placeholder="Enter username..."
//                 disabled={loading}
//               />
//             </label>
//           </div>

//           {error && (
//             <div className="form-error">
//               {error}
//             </div>
//           )}

//           <button
//             type="button"
//             className="primary-btn"
//             onClick={handleAnalyze}
//             disabled={loading}
//           >
//             {loading ? 'Analyzing...' : 'Analyze Engagement'}
//           </button>

         

//         </div>

//         {/* Analysis Result */}
//         <div className="panel">

//           <div className="panel-heading">
//             <div>
//               <h3>Analysis Result</h3>
//             </div>
//           </div>

//           {!result ? (
//             <p className="muted-text center-text">
//               Enter a username and run an engagement analysis.
//             </p>
//           ) : (
//             <div>

//               {/* Prediction Status */}
//               <div
//                 style={{
//                   padding: 18,
//                   borderRadius: 12,
//                   marginBottom: 18,
//                   background: isFraud
//                     ? 'rgba(239,68,68,0.10)'
//                     : 'rgba(16,185,129,0.10)',
//                   border: `1px solid ${
//                     isFraud ? '#ef4444' : '#10b981'
//                   }`,
//                 }}
//               >
//                 <div style={{
//                   display: 'flex',
//                   alignItems: 'center',
//                   gap: 10,
//                   marginBottom: 10,
//                 }}>
//                   {isFraud
//                     ? <AlertTriangle color="#ef4444" size={24} />
//                     : <ShieldCheck color="#10b981" size={24} />
//                   }

//                   <h3 style={{ margin: 0 }}>
//                     {STATUS[prediction.predicted_class]}
//                   </h3>
//                 </div>

//                 <h2 style={{
//                   margin: '8px 0',
//                   color: isFraud ? '#ef4444' : '#10b981',
//                 }}>
//                   {prediction.predicted_class}
//                 </h2>

//                 <p className="muted-text">
//                   {isFraud
//                     ? 'The model detected patterns associated with fraudulent engagement.'
//                     : 'The model did not detect strong fraudulent engagement patterns.'
//                   }
//                 </p>
//               </div>

//               {/* Probabilities */}
//               <div className="result-list">

//                 <li>
//                   <span>
//                     <strong>Fraud Probability:</strong>{' '}
//                     {prediction.fraud_probability}%
//                   </span>
//                 </li>

//                 <li>
//                   <span>
//                     <strong>Non-Fraud Probability:</strong>{' '}
//                     {prediction.non_fraud_probability}%
//                   </span>
//                 </li>

//                 <li>
//                   <span>
//                     <strong>Username:</strong>{' '}
//                     {account?.username || username}
//                   </span>
//                 </li>

//                 <li>
//                   <span>
//                     <strong>Dataset Profile ID:</strong>{' '}
//                     {demoDataset?.profile_id || 'N/A'}
//                   </span>
//                 </li>

//                 <li>
//                   <span>
//                     <strong>Profile Archetype:</strong>{' '}
//                     {demoDataset?.archetype || 'N/A'}
//                   </span>
//                 </li>

//                 <li>
//                   <span>
//                     <strong>Model:</strong>{' '}
//                     {prediction.model || 'N/A'}
//                   </span>
//                 </li>

//                 <li>
//                   <span>
//                     <strong>Features Used:</strong>{' '}
//                     {prediction.features_used ?? 'N/A'}
//                   </span>
//                 </li>

//                 <li>
//                   <span>
//                     <strong>Data Basis:</strong>{' '}
//                     {demoDataset?.data_basis || 'BON dataset'}
//                   </span>
//                 </li>

//               </div>

//               <p className="muted-text" style={{ marginTop: 15 }}>
//                 Probability represents the model's prediction confidence,
//                 not a verified conclusion about a real Instagram account.
//               </p>

//             </div>
//           )}

//         </div>

//       </section>

//       {/* Recent Analysis */}
//       <section className="panel">

//         <div className="panel-heading">
//           <div>
//             <h3>Recent Analysis</h3>
//           </div>
//         </div>

//         <div className="table-wrap">
//           <table>

//             <thead>
//               <tr>
//                 <th>Username</th>
//                 <th>Fraud Probability</th>
//                 <th>Status</th>
//               </tr>
//             </thead>

//             <tbody>

//               {rows.map((item, index) => {
//                 const level = item.level || 'Low'
//                 const fraud = level === 'High'

//                 return (
//                   <tr key={item.id || index}>
//                     <td>{item.account || 'Unknown'}</td>

//                     <td>
//                       {Number(item.score).toFixed(1)}%
//                     </td>

//                     <td>
//                       <span
//                         className={`risk-badge ${
//                           fraud ? 'high' : 'low'
//                         }`}
//                       >
//                         {fraud ? 'Fake' : 'Authentic'}
//                       </span>
//                     </td>
//                   </tr>
//                 )
//               })}

//               {rows.length === 0 && (
//                 <tr>
//                   <td colSpan="3" className="empty-row">
//                     No analysis yet.
//                   </td>
//                 </tr>
//               )}

//             </tbody>

//           </table>
//         </div>

//       </section>

//       {/* Other Detection Modules */}
//       <section className="panel">

//         <div className="tabs">

//           <button
//             type="button"
//             className={tab === 'engagement' ? 'on' : ''}
//             onClick={() => setTab('engagement')}
//           >
//             <Check size={14} /> Engagement
//           </button>

//           <button
//             type="button"
//             className={tab === 'spam' ? 'on' : ''}
//             onClick={() => setTab('spam')}
//           >
//             Spam Comment
//           </button>

//           <button
//             type="button"
//             className={tab === 'coord' ? 'on' : ''}
//             onClick={() => setTab('coord')}
//           >
//             Coordinated Activity
//           </button>

//         </div>

//         <div style={{ padding: 20 }}>

//           {tab === 'engagement' && (
//             <>
//               <h3>BON Engagement Detection</h3>
//               <p className="muted-text">
//                 This module uses the username-based BON engagement prediction endpoint.
//               </p>
//             </>
//           )}

//           {tab === 'spam' && (
//             <>
//               <h3>Spam Comment Detection</h3>
//               <p className="muted-text">
//                 Backend integration is pending.
//               </p>
//             </>
//           )}

//           {tab === 'coord' && (
//             <>
//               <h3>Coordinated Activity Detection</h3>
//               <p className="muted-text">
//                 Backend integration is pending.
//               </p>
//             </>
//           )}

//         </div>

//       </section>

//     </div>
//   )
// }




import { useState } from 'react'
import { analyzeEngagementByUsername } from '../services/detectionService'
import { Heart, Search, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react'

export default function FakeEngagement() {
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const handleAnalyze = async (e) => {
    e.preventDefault()
    if (!username.trim()) return

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const data = await analyzeEngagementByUsername(username)
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.detail?.message || err.message || 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-stack">
      <section className="dash-grid">
        
        {/* Left Side: Input Area */}
        <div className="panel">
          <div className="panel-heading">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="stat-icon pink" style={{ width: '45px', height: '45px', borderRadius: '12px' }}>
                <Heart size={22} />
              </div>
              <div>
                <h3>Fake Engagement</h3>
                <p>Analyze engagement quality.</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleAnalyze}>
            <label style={{ display: 'block', margin: '15px 0 8px', fontSize: '13px', color: '#8d98c4' }}>
              Instagram Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. its_akanksha_5948"
              style={{ width: '100%', padding: '12px', borderRadius: '8px', background: '#0b112c', border: '1px solid #18234d', color: 'white', marginBottom: '15px' }}
            />
            
            <button 
              type="submit" 
              className="primary-btn" 
              disabled={loading}
              style={{ background: 'linear-gradient(135deg, #a855f7, #ec4899)', border: 'none', padding: '12px 24px', borderRadius: '8px', color: 'white', fontWeight: 'bold' }}
            >
              {loading ? 'Analyzing...' : 'Analyze Engagement'}
            </button>
          </form>

          {error && (
            <div style={{ marginTop: '20px', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ff8a93', borderRadius: '8px' }}>
              {error}
            </div>
          )}
        </div>

        {/* Right Side: Result Area */}
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Analysis Result</h3>
            </div>
          </div>

          {!result ? (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8d98c4' }}>
              Enter a username and run an engagement analysis.
            </div>
          ) : (
            <div>
              {/* Main Status Box */}
              <div style={{ 
                padding: '20px', borderRadius: '12px', marginBottom: '20px',
                background: result.engagement_prediction.is_fraud ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                border: `1px solid ${result.engagement_prediction.is_fraud ? '#ef4444' : '#10b981'}`
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  {result.engagement_prediction.is_fraud ? <ShieldAlert color="#ef4444" size={24} /> : <CheckCircle color="#10b981" size={24} />}
                  <h2 style={{ color: result.engagement_prediction.is_fraud ? '#ef4444' : '#10b981', margin: 0, fontSize: '22px' }}>
                    {result.engagement_prediction.is_fraud ? 'Fake Engagement Detected' : 'Authentic Engagement'}
                  </h2>
                </div>
                <p style={{ color: '#e8ecff', margin: 0, fontSize: '14px' }}>
                  {result.engagement_prediction.is_fraud 
                    ? 'The model detected patterns associated with fraudulent engagement.'
                    : 'The engagement patterns look natural and authentic.'}
                </p>
              </div>

              {/* Probability Bars */}
              <div style={{ marginBottom: '25px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '13px' }}>
                  <span>Fraud Probability</span>
                  <strong style={{ color: '#ef4444' }}>{result.engagement_prediction.fraud_probability}%</strong>
                </div>
                <div style={{ height: '8px', background: '#18234d', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${result.engagement_prediction.fraud_probability}%`, height: '100%', background: '#ef4444', borderRadius: '4px' }}></div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '13px', marginTop: '15px' }}>
                  <span>Non-Fraud Probability</span>
                  <strong style={{ color: '#10b981' }}>{result.engagement_prediction.non_fraud_probability}%</strong>
                </div>
                <div style={{ height: '8px', background: '#18234d', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${result.engagement_prediction.non_fraud_probability}%`, height: '100%', background: '#10b981', borderRadius: '4px' }}></div>
                </div>
              </div>

              {/* Account Details (Only relevant info) */}
              <div style={{ borderTop: '1px solid #18234d', paddingTop: '20px' }}>
                <h4 style={{ marginBottom: '15px', fontSize: '14px', color: '#8d98c4' }}>Account Details</h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div>
                    <span style={{ fontSize: '12px', color: '#8d98c4' }}>Username</span>
                    <p style={{ margin: '4px 0 0', fontWeight: 'bold' }}>{result.account.username}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '12px', color: '#8d98c4' }}>Followers</span>
                    <p style={{ margin: '4px 0 0', fontWeight: 'bold' }}>{result.account.followers?.toLocaleString() || 'N/A'}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '12px', color: '#8d98c4' }}>Following</span>
                    <p style={{ margin: '4px 0 0', fontWeight: 'bold' }}>{result.account.following?.toLocaleString() || 'N/A'}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '12px', color: '#8d98c4' }}>Archetype</span>
                    <p style={{ margin: '4px 0 0', fontWeight: 'bold', textTransform: 'capitalize' }}>
                      {result.demo_dataset?.archetype?.replace(/_/g, ' ') || 'Unknown'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Disclaimer */}
              <div style={{ marginTop: '25px', fontSize: '11px', color: '#8d98c4', textAlign: 'center', borderTop: '1px solid #18234d', paddingTop: '15px' }}>
                Note: Analysis is based on the BON demo dataset and represents the model's prediction confidence.
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}