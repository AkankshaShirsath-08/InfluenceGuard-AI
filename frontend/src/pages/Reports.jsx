
// import { useState, useEffect, useCallback } from 'react'

// import {
//   RefreshCw,
//   FileDown,
//   Eye,
//   ShieldCheck,
//   AlertTriangle,
//   Activity,
//   FileText,
//   X,
//   Clock,
// } from 'lucide-react'

// import jsPDF from 'jspdf'
// import autoTable from 'jspdf-autotable'

// import {
//   getReports,
//   getReportDetails,
// } from '../services/reportService'

// import { dateLabel } from '../utils/result'
// import '../styles/results.css'

// // ==================================================
// // CONSTANTS
// // ==================================================

// const CLASS_LABELS = ['Bot', 'Real', 'Scam', 'Spam']

// const REPORT_TYPES = {
//   account: 'Account Analysis',
//   detection: 'Detection',
//   engagement: 'Fake Engagement',
// }

// const MODULE_LABELS = {
//   bot_detection: 'Bot Detection',
//   account_classification: 'Account Classification',
//   fake_engagement: 'Fake Engagement',
//   network_analysis: 'Network Analysis',
//   spam_detection: 'Spam Detection',
// }

// // ==================================================
// // REPORT HELPERS
// // ==================================================

// const getReportArray = (data) => {
//   if (Array.isArray(data)) return data
//   if (Array.isArray(data?.reports)) return data.reports
//   if (Array.isArray(data?.items)) return data.items
//   if (Array.isArray(data?.data?.reports)) return data.data.reports
//   if (Array.isArray(data?.result?.reports)) return data.result.reports
//   if (Array.isArray(data?.data?.items)) return data.data.items

//   return []
// }

// const getReportRoot = (data) => {
//   if (!data || typeof data !== 'object') return {}

//   return (
//     data?.data?.report ||
//     data?.report ||
//     data?.data ||
//     data
//   )
// }

// const getReportData = (data) => {
//   const root = getReportRoot(data)

//   let reportData = root?.report_data ?? root

//   if (typeof reportData === 'string') {
//     try {
//       reportData = JSON.parse(reportData)
//     } catch (error) {
//       console.error('Invalid report_data JSON:', error)
//       return {}
//     }
//   }

//   return reportData && typeof reportData === 'object'
//     ? reportData
//     : {}
// }

// const getDetectionSummary = (data) => {
//   const root = getReportRoot(data)
//   const reportData = getReportData(data)

//   return (
//     reportData?.detection_summary ||
//     root?.detection_summary ||
//     {}
//   )
// }

// const getEngagementResult = (data) => {
//   const reportData = getReportData(data)

//   return (
//     reportData?.fake_engagement ||
//     reportData?.engagement_prediction ||
//     {}
//   )
// }

// const getPrediction = (data) => {
//   const root = getReportRoot(data)
//   const reportData = getReportData(data)

//   return (
//     reportData?.engagement_prediction ||
//     reportData?.fake_engagement ||
//     reportData?.prediction ||
//     root?.prediction ||
//     reportData?.result ||
//     root?.result ||
//     {}
//   )
// }

// const getAccount = (data) => {
//   const root = getReportRoot(data)
//   const reportData = getReportData(data)

//   return (
//     reportData?.account ||
//     root?.account ||
//     {}
//   )
// }

// const getUsername = (data) => {
//   const root = getReportRoot(data)
//   const reportData = getReportData(data)
//   const account = getAccount(data)

//   return (
//     root?.username ||
//     account?.username ||
//     reportData?.username ||
//     'Unknown'
//   )
// }

// const getReportId = (data) => {
//   const root = getReportRoot(data)

//   return (
//     root?.report_id ??
//     root?.id ??
//     'N/A'
//   )
// }

// const getPredictedCategory = (data) => {
//   const root = getReportRoot(data)
//   const reportData = getReportData(data)
//   const prediction = getPrediction(data)

//   return (
//     root?.predicted_class ||
//     reportData?.fake_engagement?.predicted_class ||
//     reportData?.engagement_prediction?.predicted_class ||
//     reportData?.predicted_category ||
//     prediction?.predicted_category ||
//     prediction?.predicted_class ||
//     'Not Available'
//   )
// }

// const getConfidenceScore = (data) => {
//   const root = getReportRoot(data)
//   const reportData = getReportData(data)
//   const prediction = getPrediction(data)

//   const category = getPredictedCategory(data)

//   const directScore =
//     root?.confidence_score ??
//     reportData?.confidence_score ??
//     prediction?.confidence_score

//   if (directScore !== null && directScore !== undefined) {
//     return directScore
//   }

//   if (
//     prediction?.fraud_probability !== undefined ||
//     prediction?.non_fraud_probability !== undefined
//   ) {
//     return String(category).toLowerCase() === 'fraud'
//       ? prediction.fraud_probability
//       : prediction.non_fraud_probability
//   }

//   return (
//     prediction?.confidence_scores?.[category] ??
//     null
//   )
// }

// const getConfidenceScores = (data) => {
//   const prediction = getPrediction(data)
//   const reportData = getReportData(data)

//   if (
//     prediction?.fraud_probability !== undefined ||
//     prediction?.non_fraud_probability !== undefined
//   ) {
//     return {
//       Fraud: prediction.fraud_probability ?? null,
//       'Non-Fraud': prediction.non_fraud_probability ?? null,
//     }
//   }

//   return (
//     prediction?.confidence_scores ||
//     reportData?.confidence_scores ||
//     {}
//   )
// }

// const getRiskAssessment = (data) => {
//   const root = getReportRoot(data)
//   const reportData = getReportData(data)

//   return (
//     reportData?.risk_assessment ||
//     root?.risk_assessment ||
//     {}
//   )
// }

// const getCreatedAt = (data) => {
//   const root = getReportRoot(data)

//   return (
//     root?.created_at ||
//     root?.date ||
//     new Date().toISOString()
//   )
// }

// const getStatus = (data) => {
//   const root = getReportRoot(data)

//   return (
//     root?.status ||
//     root?.report_status ||
//     'Completed'
//   )
// }

// // ==================================================
// // REPORT TYPE IDENTIFICATION
// // ==================================================

// const getAnalysisType = (data) => {
//   const root = getReportRoot(data)
//   const reportData = getReportData(data)
//   const summary = getDetectionSummary(data)

//   const reportTitle = String(
//     root?.report_title || ''
//   ).toLowerCase()

//   const engagementStatus = String(
//     reportData?.fake_engagement?.status ||
//     summary?.fake_engagement?.status ||
//     ''
//   ).toLowerCase()

//   // Identify Fake Engagement independently.
//   if (
//     reportTitle.includes('fake engagement') ||
//     reportTitle.includes('engagement') ||
//     engagementStatus === 'completed'
//   ) {
//     return 'engagement'
//   }

//   const type = String(
//     root?.analysis_type ||
//     reportData?.analysis_type ||
//     root?.report_type ||
//     reportData?.report_type ||
//     'unknown'
//   ).toLowerCase()

//   if (type.includes('engagement')) {
//     return 'engagement'
//   }

//   if (
//     type.includes('bot') ||
//     type.includes('detection')
//   ) {
//     return 'detection'
//   }

//   if (
//     type.includes('account') ||
//     type.includes('classification')
//   ) {
//     return 'account'
//   }

//   return type
// }

// const getReportTypeLabel = (type) => {
//   return REPORT_TYPES[type] || 'Analysis'
// }

// // ==================================================
// // MODULE STATUS
// // ==================================================

// const getModuleRows = (data) => {
//   const summary = getDetectionSummary(data)

//   return Object.entries(MODULE_LABELS).map(([key, label]) => {
//     const module = summary?.[key] || {}

//     const status = module.status || 'Not Run'

//     return {
//       key,
//       label,
//       status,

//       result:
//         module.predicted_class ||
//         module.predicted_category ||
//         module.result ||
//         module.prediction ||
//         (
//           module.is_bot !== undefined
//             ? (module.is_bot ? 'Bot' : 'Not Bot')
//             : '—'
//         ),

//       confidence:
//         module.confidence ??
//         module.fraud_probability ??
//         module.confidence_score ??
//         null,
//     }
//   })
// }

// const getModuleStatusClass = (status) => {
//   const value = String(status).toLowerCase()

//   if (value === 'completed') return 'success'
//   if (value === 'failed') return 'warning'

//   return 'neutral'
// }

// const getRiskScore = (data) => {
//   const risk = getRiskAssessment(data)

//   return (
//     risk?.overall_risk_score ??
//     risk?.risk_score ??
//     null
//   )
// }

// const getRiskClassification = (data) => {
//   const root = getReportRoot(data)
//   const risk = getRiskAssessment(data)

//   return (
//     risk?.risk_classification ||
//     risk?.classification ||
//     root?.overall_risk ||
//     'Not Available'
//   )
// }

// // ==================================================
// // NORMALIZE BACKEND REPORT
// // ==================================================

// const normalizeReport = (item, index) => {
//   const reportId =
//     item?.report_id ??
//     item?.id ??
//     `backend-${index}`

//   return {
//     id: reportId,
//     at: getCreatedAt(item),
//     username: getUsername(item),
//     predictedCategory: getPredictedCategory(item),
//     confidenceScore: getConfidenceScore(item),
//     confidenceScores: getConfidenceScores(item),
//     status: getStatus(item),
//     type: getAnalysisType(item),
//     response: item,
//     isBackend: true,
//   }
// }

// // ==================================================
// // FORMATTING
// // ==================================================

// const formatPercentage = (value) => {
//   if (
//     value === null ||
//     value === undefined ||
//     value === ''
//   ) {
//     return 'Not Available'
//   }

//   const number = Number(value)

//   if (!Number.isFinite(number)) {
//     return 'Not Available'
//   }

//   return `${number.toFixed(2)}%`
// }

// const formatRiskScore = (value) => {
//   if (
//     value === null ||
//     value === undefined ||
//     value === ''
//   ) {
//     return 'Not Available'
//   }

//   const number = Number(value)

//   if (!Number.isFinite(number)) {
//     return 'Not Available'
//   }

//   return `${number.toFixed(2)}`
// }

// const getConfidenceRows = (data) => {
//   const scores = getConfidenceScores(data)

//   if (Object.keys(scores).length > 0) {
//     return Object.entries(scores).map(([label, score]) => ({
//       key: label,
//       label,
//       score,
//     }))
//   }

//   return CLASS_LABELS.map((label) => ({
//     key: label,
//     label,
//     score: null,
//   }))
// }

// // ==================================================
// // BADGES
// // ==================================================

// const getCategoryBadgeClass = (category) => {
//   const normalized = String(category).toLowerCase()

//   if (normalized === 'real' || normalized === 'non-fraud') {
//     return 'success'
//   }

//   if (
//     ['bot', 'scam', 'spam', 'fraud'].includes(normalized)
//   ) {
//     return 'warning'
//   }

//   return 'neutral'
// }

// const getStatusBadgeClass = (status) => {
//   return String(status).toLowerCase() === 'completed'
//     ? 'success'
//     : 'neutral'
// }

// const getRiskBadgeClass = (risk) => {
//   const value = String(risk).toLowerCase()

//   if (value === 'high') return 'warning'
//   if (value === 'medium') return 'medium'
//   if (value === 'low') return 'success'

//   return 'neutral'
// }

// // ==================================================
// // PDF EXPORT
// // ==================================================

// const generateProfessionalPDF = (report, details = null) => {
//   const source = details || report?.response || {}

//   const username = getUsername(source)
//   const reportId = getReportId(source)
//   const category = getPredictedCategory(source)
//   const confidence = getConfidenceScore(source)
//   const confidenceRows = getConfidenceRows(source)
//   const createdAt = getCreatedAt(source)
//   const status = getStatus(source)
//   const account = getAccount(source)

//   const reportType = getAnalysisType(source)
//   const reportTypeLabel = getReportTypeLabel(reportType)

//   const moduleRows = getModuleRows(source)
//   const riskScore = getRiskScore(source)
//   const riskClassification = getRiskClassification(source)
//   const riskAssessment = getRiskAssessment(source)

//   const reportData = getReportData(source)
//   const engagement = getEngagementResult(source)

//   const doc = new jsPDF()

//   const pageWidth = doc.internal.pageSize.getWidth()
//   const pageHeight = doc.internal.pageSize.getHeight()
//   const margin = 15

//   doc.setFillColor(15, 23, 42)
//   doc.rect(0, 0, pageWidth, 42, 'F')

//   doc.setTextColor(255, 255, 255)
//   doc.setFontSize(20)
//   doc.setFont('helvetica', 'bold')
//   doc.text('InfluenceGuard AI', margin, 17)

//   doc.setFontSize(12)
//   doc.setFont('helvetica', 'normal')
//   doc.text(`${reportTypeLabel} Report`, margin, 27)

//   doc.setFontSize(9)
//   doc.text(`Report ID: ${reportId}`, margin, 35)

//   doc.text(
//     `Generated: ${dateLabel(createdAt)}`,
//     pageWidth - margin,
//     35,
//     { align: 'right' },
//   )

//   let y = 53

//   doc.setTextColor(30, 41, 59)
//   doc.setFontSize(14)
//   doc.setFont('helvetica', 'bold')
//   doc.text('Account Information', margin, y)

//   y += 5

//   autoTable(doc, {
//     startY: y,
//     head: [['Username', 'Followers', 'Following', 'Posts']],
//     body: [[
//       username,
//       String(account?.followers ?? 'N/A'),
//       String(account?.following ?? 'N/A'),
//       String(account?.posts ?? 'N/A'),
//     ]],
//     theme: 'grid',
//     styles: { fontSize: 9, cellPadding: 4 },
//     headStyles: {
//       fillColor: [37, 99, 235],
//       textColor: [255, 255, 255],
//       fontStyle: 'bold',
//     },
//     margin: { left: margin, right: margin },
//   })

//   y = doc.lastAutoTable.finalY + 12

//   // Engagement-specific prediction details
//   if (reportType === 'engagement') {
//     doc.setFontSize(14)
//     doc.setFont('helvetica', 'bold')
//     doc.text('Fake Engagement Prediction', margin, y)

//     y += 5

//     autoTable(doc, {
//       startY: y,
//       head: [[
//         'Predicted Result',
//         'Fraud Probability',
//         'Non-Fraud Probability',
//       ]],
//       body: [[
//         engagement?.predicted_class || category,
//         formatPercentage(engagement?.fraud_probability),
//         formatPercentage(engagement?.non_fraud_probability),
//       ]],
//       theme: 'grid',
//       styles: {
//         fontSize: 9,
//         cellPadding: 5,
//         halign: 'center',
//       },
//       headStyles: {
//         fillColor: [37, 99, 235],
//         textColor: [255, 255, 255],
//       },
//       margin: { left: margin, right: margin },
//     })

//     y = doc.lastAutoTable.finalY + 10

//     doc.setFontSize(10)
//     doc.setFont('helvetica', 'normal')

//     const modelText = [
//       `Model: ${engagement?.model || 'BON Engagement Fraud Model'}`,
//       `Features used: ${engagement?.features_used ?? 16}`,
//       `Dataset: ${reportData?.demo_dataset?.data_basis || 'BON dataset'}`,
//     ]

//     modelText.forEach((line) => {
//       doc.text(line, margin, y)
//       y += 6
//     })

//     y += 5
//   } else {
//     doc.setFontSize(14)
//     doc.setFont('helvetica', 'bold')
//     doc.text('ML Classification', margin, y)

//     y += 5

//     autoTable(doc, {
//       startY: y,
//       head: [[
//         'Predicted Category',
//         'Model Confidence',
//         'Report Status',
//       ]],
//       body: [[
//         category,
//         formatPercentage(confidence),
//         status,
//       ]],
//       theme: 'grid',
//       styles: {
//         fontSize: 10,
//         cellPadding: 5,
//         halign: 'center',
//       },
//       headStyles: {
//         fillColor: [37, 99, 235],
//         textColor: [255, 255, 255],
//       },
//       margin: { left: margin, right: margin },
//     })

//     y = doc.lastAutoTable.finalY + 12
//   }

//   if (y > 230) {
//     doc.addPage()
//     y = 20
//   }

//   doc.setFontSize(14)
//   doc.setFont('helvetica', 'bold')
//   doc.text(
//     reportType === 'engagement'
//       ? 'Model Probabilities'
//       : 'Model Confidence Scores',
//     margin,
//     y,
//   )

//   y += 5

//   autoTable(doc, {
//     startY: y,
//     head: [['Category', 'Probability / Confidence']],
//     body: confidenceRows.map((row) => [
//       row.label,
//       formatPercentage(row.score),
//     ]),
//     theme: 'striped',
//     styles: { fontSize: 10, cellPadding: 5 },
//     headStyles: {
//       fillColor: [37, 99, 235],
//       textColor: [255, 255, 255],
//     },
//     margin: { left: margin, right: margin },
//   })

//   y = doc.lastAutoTable.finalY + 12

//   if (y > 230) {
//     doc.addPage()
//     y = 20
//   }

//   doc.setFontSize(14)
//   doc.setFont('helvetica', 'bold')
//   doc.text('Detection Summary', margin, y)

//   y += 5

//   autoTable(doc, {
//     startY: y,
//     head: [[
//       'Detection Module',
//       'Status',
//       'Result',
//       'Confidence',
//     ]],
//     body: moduleRows.map((row) => [
//       row.label,
//       row.status,
//       row.result,
//       row.confidence === null
//         ? 'N/A'
//         : formatPercentage(row.confidence),
//     ]),
//     theme: 'grid',
//     styles: { fontSize: 8, cellPadding: 4 },
//     headStyles: {
//       fillColor: [37, 99, 235],
//       textColor: [255, 255, 255],
//     },
//     margin: { left: margin, right: margin },
//   })

//   y = doc.lastAutoTable.finalY + 12

//   if (y > 235) {
//     doc.addPage()
//     y = 20
//   }

//   doc.setFontSize(14)
//   doc.setFont('helvetica', 'bold')
//   doc.text('Risk Assessment', margin, y)

//   y += 5

//   autoTable(doc, {
//     startY: y,
//     head: [['Overall Risk Score', 'Risk Classification']],
//     body: [[
//       formatRiskScore(riskScore),
//       riskClassification,
//     ]],
//     theme: 'grid',
//     styles: {
//       fontSize: 10,
//       cellPadding: 5,
//       halign: 'center',
//     },
//     headStyles: {
//       fillColor: [37, 99, 235],
//       textColor: [255, 255, 255],
//     },
//     margin: { left: margin, right: margin },
//   })

//   y = doc.lastAutoTable.finalY + 8

//   if (riskAssessment?.reason) {
//     const lines = doc.splitTextToSize(
//       String(riskAssessment.reason),
//       pageWidth - margin * 2,
//     )

//     if (y + lines.length * 5 > pageHeight - 20) {
//       doc.addPage()
//       y = 20
//     }

//     doc.setFontSize(9)
//     doc.setFont('helvetica', 'normal')
//     doc.text(lines, margin, y)
//   }

//   const pageCount = doc.internal.getNumberOfPages()

//   for (let i = 1; i <= pageCount; i++) {
//     doc.setPage(i)
//     doc.setFontSize(8)
//     doc.setTextColor(120, 120, 120)

//     doc.text(
//       'InfluenceGuard AI | Analysis Report',
//       margin,
//       pageHeight - 8,
//     )

//     doc.text(
//       `Page ${i} of ${pageCount}`,
//       pageWidth - margin,
//       pageHeight - 8,
//       { align: 'right' },
//     )
//   }

//   doc.save(`InfluenceGuard-Report-${reportId}.pdf`)
// }

// // ==================================================
// // REPORTS PAGE
// // ==================================================

// export default function Reports() {
//   const [backendReports, setBackendReports] = useState([])
//   const [fetching, setFetching] = useState(true)
//   const [fetchError, setFetchError] = useState('')

//   const [tab, setTab] = useState('all')
//   const [view, setView] = useState(null)

//   const [detailsLoading, setDetailsLoading] = useState(false)
//   const [detailsError, setDetailsError] = useState('')

//   const [exportingId, setExportingId] = useState(null)

//   // FETCH REPORTS

//   const fetchBackendReports = useCallback(async () => {
//     setFetching(true)
//     setFetchError('')

//     try {
//       const data = await getReports()

//       const formattedData = getReportArray(data).map(
//         (item, index) => normalizeReport(item, index),
//       )

//       setBackendReports(formattedData)
//     } catch (err) {
//       console.error('Backend reports error:', err)

//       setFetchError(
//         err.message || 'Failed to fetch reports.',
//       )

//       setBackendReports([])
//     } finally {
//       setFetching(false)
//     }
//   }, [])

//   useEffect(() => {
//     fetchBackendReports()
//   }, [fetchBackendReports])

//   // FILTER REPORTS

//   const rows = backendReports.filter((report) => {
//     if (tab === 'all') return true
//     if (tab === 'account') return report.type === 'account'
//     if (tab === 'detection') return report.type === 'detection'
//     if (tab === 'engagement') return report.type === 'engagement'

//     return false
//   })

//   // VIEW REPORT

//   const handleView = async (report) => {
//     setView(report)
//     setDetailsError('')
//     setDetailsLoading(false)

//     if (!report.isBackend) return

//     setDetailsLoading(true)

//     try {
//       const details = await getReportDetails(report.id)

//       setView((previous) => {
//         if (!previous || previous.id !== report.id) {
//           return previous
//         }

//         return {
//           ...previous,
//           details,
//         }
//       })
//     } catch (err) {
//       console.error('Report details error:', err)

//       setDetailsError(
//         err.message || 'Unable to fetch report details.',
//       )
//     } finally {
//       setDetailsLoading(false)
//     }
//   }

//   // EXPORT PDF

//   const handleExport = async (report) => {
//     setExportingId(report.id)

//     try {
//       let details =
//         report.details ||
//         report.response ||
//         {}

//       if (report.isBackend) {
//         try {
//           const fetchedDetails = await getReportDetails(report.id)

//           if (fetchedDetails) {
//             details = fetchedDetails
//           }
//         } catch (detailsError) {
//           console.warn(
//             'Using available report data for PDF.',
//             detailsError,
//           )
//         }
//       }

//       generateProfessionalPDF(report, details)
//     } catch (err) {
//       console.error('PDF export error:', err)

//       alert(
//         `PDF download failed: ${err.message || 'Unknown error'}`,
//       )
//     } finally {
//       setExportingId(null)
//     }
//   }

//   // CURRENT REPORT DATA

//   const reportSource =
//     view?.details ||
//     view?.response ||
//     {}

//   const reportAccount = view
//     ? getUsername(reportSource)
//     : 'Unknown'

//   const reportId = view
//     ? getReportId(reportSource)
//     : 'N/A'

//   const predictedCategory = view
//     ? getPredictedCategory(reportSource)
//     : 'Not Available'

//   const confidence = view
//     ? getConfidenceScore(reportSource)
//     : null

//   const confidenceRows = view
//     ? getConfidenceRows(reportSource)
//     : []

//   const reportStatus = view
//     ? getStatus(reportSource)
//     : 'Completed'

//   const reportCreatedAt = view
//     ? getCreatedAt(reportSource)
//     : null

//   const account = view
//     ? getAccount(reportSource)
//     : {}

//   const reportType = view
//     ? getAnalysisType(reportSource)
//     : 'unknown'

//   const moduleRows = view
//     ? getModuleRows(reportSource)
//     : []

//   const riskScore = view
//     ? getRiskScore(reportSource)
//     : null

//   const riskClassification = view
//     ? getRiskClassification(reportSource)
//     : 'Not Available'

//   const riskAssessment = view
//     ? getRiskAssessment(reportSource)
//     : {}

//   const engagement = view
//     ? getEngagementResult(reportSource)
//     : {}

//   const reportData = view
//     ? getReportData(reportSource)
//     : {}

//   // ==================================================
//   // JSX
//   // ==================================================

//   return (
//     <div className="page-stack">

//       {/* REPORTS TABLE */}

//       <section className="panel">

//         <div className="panel-heading">

//           <div className="tabs flat">

//             {[
//               ['all', 'All Reports'],
//               ['account', 'Account Reports'],
//               ['detection', 'Detection Reports'],
//               ['engagement', 'Engagement Reports'],
//             ].map(([key, label]) => (
//               <button
//                 key={key}
//                 className={tab === key ? 'on' : ''}
//                 onClick={() => setTab(key)}
//               >
//                 {label}
//               </button>
//             ))}

//           </div>

//           <div className="row-gap">

//             <button
//               className="view-all"
//               onClick={fetchBackendReports}
//               disabled={fetching}
//             >
//               <RefreshCw size={14} />
//               {fetching ? 'Refreshing...' : 'Refresh'}
//             </button>

//           </div>

//         </div>

//         {fetchError && (
//           <div className="form-error">
//             {fetchError}
//           </div>
//         )}

//         <div className="table-wrap">

//           <table>

//             <thead>
//               <tr>
//                 <th>Date</th>
//                 <th>Account</th>
//                 <th>Predicted Category</th>
//                 <th>Confidence</th>
//                 <th>Status</th>
//                 <th>Action</th>
//               </tr>
//             </thead>

//             <tbody>

//               {fetching ? (

//                 <tr>
//                   <td colSpan="6" className="empty-row">
//                     Loading reports from database...
//                   </td>
//                 </tr>

//               ) : rows.length > 0 ? (

//                 rows.map((report) => (

//                   <tr key={report.id}>

//                     <td>{dateLabel(report.at)}</td>

//                     <td>
//                       <strong>{report.username}</strong>
//                     </td>

//                     <td>
//                       <span
//                         className={`report-result-badge ${getCategoryBadgeClass(report.predictedCategory)}`}
//                       >
//                         {report.predictedCategory}
//                       </span>
//                     </td>

//                     <td>
//                       {formatPercentage(report.confidenceScore)}
//                     </td>

//                     <td>
//                       <span
//                         className={`report-result-badge ${getStatusBadgeClass(report.status)}`}
//                       >
//                         {report.status}
//                       </span>
//                     </td>

//                     <td>
//                       <div className="row-gap">

//                         <button
//                           className="view-all"
//                           onClick={() => handleView(report)}
//                           title="View report"
//                         >
//                           <Eye size={14} />
//                           View
//                         </button>

//                         <button
//                           className="view-all"
//                           onClick={() => handleExport(report)}
//                           disabled={exportingId === report.id}
//                           title="Download PDF"
//                         >
//                           <FileDown size={14} />
//                           {exportingId === report.id
//                             ? 'Downloading...'
//                             : 'PDF'}
//                         </button>

//                       </div>
//                     </td>

//                   </tr>

//                 ))

//               ) : (

//                 <tr>
//                   <td colSpan="6" className="empty-row">
//                     No reports found for this category.
//                     {tab === 'account'
//                       ? ' Analyze an account first to generate a report.'
//                       : ' Complete an analysis in this module to generate a report.'}
//                   </td>
//                 </tr>

//               )}

//             </tbody>

//           </table>

//         </div>

//       </section>

//       {/* REPORT DETAILS MODAL */}

//       {view && (

//         <div
//           className="modal-back"
//           onClick={() => setView(null)}
//         >

//           <div
//             className="modal report-modal"
//             onClick={(e) => e.stopPropagation()}
//           >

//             {/* HEADER */}

//             <div className="report-header">

//               <div className="report-header-title">

//                 <div className="report-logo">
//                   <ShieldCheck size={24} />
//                 </div>

//                 <div>

//                   <h2>
//                     {getReportTypeLabel(reportType)} Report
//                   </h2>

//                   <p>
//                     Account: <strong>{reportAccount}</strong>
//                   </p>

//                 </div>

//               </div>

//               <button
//                 className="icon-button"
//                 onClick={() => setView(null)}
//               >
//                 <X size={18} />
//               </button>

//             </div>

//             {/* REPORT META */}

//             <div className="report-meta">

//               <span>
//                 <FileText size={14} />
//                 Report ID: {reportId}
//               </span>

//               <span>
//                 Generated: {dateLabel(reportCreatedAt || view.at)}
//               </span>

//             </div>

//             {detailsLoading && (
//               <div className="empty-row">
//                 Loading report details...
//               </div>
//             )}

//             {detailsError && (
//               <div className="form-error">
//                 {detailsError}
//               </div>
//             )}

//             {!detailsLoading && (

//               <div className="professional-report">

//                 {/* ACCOUNT INFORMATION */}

//                 <section className="report-block">

//                   <div className="report-section-title">

//                     <div className="report-section-icon">
//                       <Activity size={18} />
//                     </div>

//                     <div>
//                       <h3>Account Information</h3>
//                       <p>Dataset account details</p>
//                     </div>

//                   </div>

//                   <div className="report-information-grid">

//                     <div className="report-information-item">
//                       <span>Username</span>
//                       <strong>{reportAccount}</strong>
//                     </div>

//                     <div className="report-information-item">
//                       <span>Followers</span>
//                       <strong>{account?.followers ?? 'N/A'}</strong>
//                     </div>

//                     <div className="report-information-item">
//                       <span>Following</span>
//                       <strong>{account?.following ?? 'N/A'}</strong>
//                     </div>

//                     <div className="report-information-item">
//                       <span>Posts</span>
//                       <strong>{account?.posts ?? 'N/A'}</strong>
//                     </div>

//                   </div>

//                   {reportData?.demo_dataset && (
//                     <div className="report-module-note">
//                       Dataset Profile: {reportData.demo_dataset.profile_id}
//                       {' | '}
//                       {reportData.demo_dataset.archetype}
//                     </div>
//                   )}

//                 </section>

//                 {/* ML CLASSIFICATION */}

//                 {reportType === 'engagement' ? (

//                   <section className="report-risk-overview">

//                     <div className="report-risk-card">

//                       <div className="report-risk-icon">
//                         <ShieldCheck size={20} />
//                       </div>

//                       <div>
//                         <span className="report-label">
//                           Engagement Prediction
//                         </span>

//                         <div className="report-score">
//                           {engagement?.predicted_class || predictedCategory}
//                         </div>

//                         <span
//                           className={`report-result-badge ${getCategoryBadgeClass(engagement?.predicted_class || predictedCategory)}`}
//                         >
//                           {engagement?.predicted_class || predictedCategory}
//                         </span>
//                       </div>

//                     </div>

//                     <div className="report-stat-card">

//                       <span className="report-label">
//                         Fraud Probability
//                       </span>

//                       <strong>
//                         {formatPercentage(engagement?.fraud_probability)}
//                       </strong>

//                       <span className="report-stat-caption">
//                         Model fraud probability
//                       </span>

//                     </div>

//                     <div className="report-stat-card">

//                       <span className="report-label">
//                         Non-Fraud Probability
//                       </span>

//                       <strong>
//                         {formatPercentage(engagement?.non_fraud_probability)}
//                       </strong>

//                       <span className="report-stat-caption">
//                         Model non-fraud probability
//                       </span>

//                     </div>

//                   </section>

//                 ) : (

//                   <section className="report-risk-overview">

//                     <div className="report-risk-card">

//                       <div className="report-risk-icon">
//                         <ShieldCheck size={20} />
//                       </div>

//                       <div>
//                         <span className="report-label">
//                           Predicted Category
//                         </span>

//                         <div className="report-score">
//                           {predictedCategory}
//                         </div>

//                         <span
//                           className={`report-result-badge ${getCategoryBadgeClass(predictedCategory)}`}
//                         >
//                           {predictedCategory}
//                         </span>
//                       </div>

//                     </div>

//                     <div className="report-stat-card">

//                       <span className="report-label">
//                         Model Confidence
//                       </span>

//                       <strong>
//                         {formatPercentage(confidence)}
//                       </strong>

//                       <span className="report-stat-caption">
//                         Predicted category probability
//                       </span>

//                     </div>

//                     <div className="report-stat-card">

//                       <span className="report-label">
//                         Report Status
//                       </span>

//                       <strong>{reportStatus}</strong>

//                       <span className="report-stat-caption">
//                         Analysis status
//                       </span>

//                     </div>

//                   </section>

//                 )}

//                 {/* ENGAGEMENT MODEL INFORMATION */}

//                 {reportType === 'engagement' && (

//                   <section className="report-block">

//                     <div className="report-section-title">

//                       <div className="report-section-icon">
//                         <Activity size={18} />
//                       </div>

//                       <div>
//                         <h3>Model Information</h3>
//                         <p>Trained BON engagement model details</p>
//                       </div>

//                     </div>

//                     <div className="report-information-grid">

//                       <div className="report-information-item">
//                         <span>Model</span>
//                         <strong>
//                           {engagement?.model || 'BON Engagement Fraud Model'}
//                         </strong>
//                       </div>

//                       <div className="report-information-item">
//                         <span>Features Used</span>
//                         <strong>{engagement?.features_used ?? 16}</strong>
//                       </div>

//                       <div className="report-information-item">
//                         <span>Dataset</span>
//                         <strong>BON Dataset</strong>
//                       </div>

//                       <div className="report-information-item">
//                         <span>Data Type</span>
//                         <strong>Demo Dataset</strong>
//                       </div>

//                     </div>

//                   </section>

//                 )}

//                 {/* CONFIDENCE SUMMARY */}

//                 <section className="report-block">

//                   <div className="report-section-title">

//                     <div className="report-section-icon">
//                       <Activity size={18} />
//                     </div>

//                     <div>
//                       <h3>
//                         {reportType === 'engagement'
//                           ? 'Model Probabilities'
//                           : 'Model Confidence Scores'}
//                       </h3>

//                       <p>
//                         Probability assigned by the trained classification model
//                       </p>
//                     </div>

//                   </div>

//                   <div className="report-table-wrap">

//                     <table className="professional-report-table">

//                       <thead>
//                         <tr>
//                           <th>Category</th>
//                           <th>Confidence / Probability</th>
//                         </tr>
//                       </thead>

//                       <tbody>

//                         {confidenceRows.map((row) => (

//                           <tr key={row.key}>
//                             <td>
//                               <strong>{row.label}</strong>
//                             </td>

//                             <td>
//                               {formatPercentage(row.score)}
//                             </td>
//                           </tr>

//                         ))}

//                       </tbody>

//                     </table>

//                   </div>

//                 </section>

//                 {/* DETECTION SUMMARY */}

//                 <section className="report-block">

//                   <div className="report-section-title">

//                     <div className="report-section-icon">
//                       <Activity size={18} />
//                     </div>

//                     <div>
//                       <h3>Detection Summary</h3>
//                       <p>
//                         Execution status of analysis modules
//                       </p>
//                     </div>

//                   </div>

//                   <div className="report-table-wrap">

//                     <table className="professional-report-table">

//                       <thead>
//                         <tr>
//                           <th>Detection Module</th>
//                           <th>Status</th>
//                           <th>Result</th>
//                           <th>Confidence</th>
//                         </tr>
//                       </thead>

//                       <tbody>

//                         {moduleRows.map((module) => (

//                           <tr key={module.key}>

//                             <td>
//                               <strong>{module.label}</strong>
//                             </td>

//                             <td>
//                               <span
//                                 className={`report-result-badge ${getModuleStatusClass(module.status)}`}
//                               >
//                                 {module.status}
//                               </span>
//                             </td>

//                             <td>{module.result}</td>

//                             <td>
//                               {module.confidence === null
//                                 ? 'N/A'
//                                 : formatPercentage(module.confidence)}
//                             </td>

//                           </tr>

//                         ))}

//                       </tbody>

//                     </table>

//                   </div>

//                   <div className="report-module-note">
//                     <Clock size={15} />
//                     Modules marked Not Run were not executed as part of this analysis.
//                   </div>

//                 </section>

//                 {/* RISK ASSESSMENT */}

//                 <section className="report-block">

//                   <div className="report-section-title">

//                     <div className="report-section-icon">
//                       <AlertTriangle size={18} />
//                     </div>

//                     <div>
//                       <h3>Risk Assessment</h3>
//                       <p>
//                         Risk assessment returned by the backend
//                       </p>
//                     </div>

//                   </div>

//                   <div className="report-assessment">

//                     <div className="report-assessment-score">
//                       <span>Overall Risk Score</span>
//                       <strong>{formatRiskScore(riskScore)}</strong>
//                     </div>

//                     <div className="report-assessment-description">

//                       <span className="report-label">
//                         Risk Classification
//                       </span>

//                       <span
//                         className={`report-risk-badge ${getRiskBadgeClass(riskClassification)}`}
//                       >
//                         {riskClassification}
//                       </span>

//                       <p>
//                         {riskAssessment?.reason ||
//                           'A separate risk calculation is not currently available from the backend.'}
//                       </p>

//                     </div>

//                   </div>

//                 </section>

//                 {/* REPORT INFORMATION */}

//                 <section className="report-block">

//                   <div className="report-section-title">

//                     <div className="report-section-icon">
//                       <FileText size={18} />
//                     </div>

//                     <div>
//                       <h3>Report Information</h3>
//                       <p>Saved report details</p>
//                     </div>

//                   </div>

//                   <div className="report-information-grid">

//                     <div className="report-information-item">
//                       <span>Report ID</span>
//                       <strong>{reportId}</strong>
//                     </div>

//                     <div className="report-information-item">
//                       <span>Account</span>
//                       <strong>{reportAccount}</strong>
//                     </div>

//                     <div className="report-information-item">
//                       <span>Report Type</span>
//                       <strong>{getReportTypeLabel(reportType)}</strong>
//                     </div>

//                     <div className="report-information-item">
//                       <span>Predicted Category</span>
//                       <strong>{predictedCategory}</strong>
//                     </div>

//                     <div className="report-information-item">
//                       <span>Model Confidence</span>
//                       <strong>{formatPercentage(confidence)}</strong>
//                     </div>

//                     <div className="report-information-item">
//                       <span>Report Status</span>
//                       <strong>{reportStatus}</strong>
//                     </div>

//                     <div className="report-information-item">
//                       <span>Created Date</span>
//                       <strong>{dateLabel(reportCreatedAt)}</strong>
//                     </div>

//                   </div>

//                 </section>

//                 {/* CONCLUSION */}

//                 <section className="report-conclusion">

//                   <div className="report-conclusion-icon">
//                     <ShieldCheck size={20} />
//                   </div>

//                   <div>

//                     <h3>Conclusion</h3>

//                     {reportType === 'engagement' ? (

//                       <p>
//                         The BON Engagement Fraud Model classified
//                         this account as{' '}
//                         <strong>{predictedCategory}</strong>.
//                         Fraud probability:{' '}
//                         <strong>
//                           {formatPercentage(engagement?.fraud_probability)}
//                         </strong>.
//                         Non-fraud probability:{' '}
//                         <strong>
//                           {formatPercentage(engagement?.non_fraud_probability)}
//                         </strong>.
//                         These are model probabilities, not independent
//                         Fake Followers or Fake Likes detector results.
//                       </p>

//                     ) : (

//                       <p>
//                         The trained machine learning model classified
//                         this account as{' '}
//                         <strong>{predictedCategory}</strong> with{' '}
//                         <strong>{formatPercentage(confidence)}</strong>{' '}
//                         confidence. These are model classification
//                         probabilities, not separate detector results.
//                       </p>

//                     )}

//                   </div>

//                 </section>

//                 {/* DISCLAIMER */}

//                 <div className="report-disclaimer">
//                   <strong>Disclaimer:</strong>{' '}
//                   This report summarizes the dataset-based
//                   machine learning prediction. It does not independently
//                   verify live Instagram account activity.
//                 </div>

//               </div>

//             )}

//             {/* MODAL ACTIONS */}

//             <div className="report-modal-actions">

//               <button
//                 className="primary-btn small"
//                 onClick={() => handleExport(view)}
//                 disabled={exportingId === view.id}
//               >
//                 <FileDown size={14} />

//                 {exportingId === view.id
//                   ? 'Downloading...'
//                   : 'Download PDF'}
//               </button>

//             </div>

//           </div>

//         </div>

//       )}

//     </div>
//   )
// }







import { useState, useEffect, useCallback } from 'react'

import {
  RefreshCw,
  FileDown,
  Eye,
  ShieldCheck,
  AlertTriangle,
  Activity,
  FileText,
  X,
  Clock,
} from 'lucide-react'

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

import {
  getReports,
  getReportDetails,
} from '../services/reportService'

import { dateLabel } from '../utils/result'
import '../styles/results.css'

// ==================================================
// CONSTANTS
// ==================================================

const CLASS_LABELS = ['Bot', 'Real', 'Scam', 'Spam']

const REPORT_TYPES = {
  account: 'Account Analysis',
  detection: 'Detection',
  engagement: 'Fake Engagement',
}

const MODULE_LABELS = {
  bot_detection: 'Bot Detection',
  account_classification: 'Account Classification',
  fake_engagement: 'Fake Engagement',
  network_analysis: 'Network Analysis',
  spam_detection: 'Spam Detection',
}

// PDF theme colours (match the purple UI theme)
const PDF_PRIMARY = [109, 61, 240]
const PDF_HEADER = [91, 61, 245]

// ==================================================
// REPORT HELPERS
// ==================================================

const getReportArray = (data) => {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.reports)) return data.reports
  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.data?.reports)) return data.data.reports
  if (Array.isArray(data?.result?.reports)) return data.result.reports
  if (Array.isArray(data?.data?.items)) return data.data.items

  return []
}

const getReportRoot = (data) => {
  if (!data || typeof data !== 'object') return {}

  return (
    data?.data?.report ||
    data?.report ||
    data?.data ||
    data
  )
}

const getReportData = (data) => {
  const root = getReportRoot(data)

  let reportData = root?.report_data ?? root

  if (typeof reportData === 'string') {
    try {
      reportData = JSON.parse(reportData)
    } catch (error) {
      console.error('Invalid report_data JSON:', error)
      return {}
    }
  }

  return reportData && typeof reportData === 'object'
    ? reportData
    : {}
}

const getDetectionSummary = (data) => {
  const root = getReportRoot(data)
  const reportData = getReportData(data)

  return (
    reportData?.detection_summary ||
    root?.detection_summary ||
    {}
  )
}

const getEngagementResult = (data) => {
  const reportData = getReportData(data)

  return (
    reportData?.fake_engagement ||
    reportData?.engagement_prediction ||
    {}
  )
}

const getPrediction = (data) => {
  const root = getReportRoot(data)
  const reportData = getReportData(data)

  return (
    reportData?.engagement_prediction ||
    reportData?.fake_engagement ||
    reportData?.prediction ||
    root?.prediction ||
    reportData?.result ||
    root?.result ||
    {}
  )
}

const getAccount = (data) => {
  const root = getReportRoot(data)
  const reportData = getReportData(data)

  return (
    reportData?.account ||
    root?.account ||
    {}
  )
}

const getUsername = (data) => {
  const root = getReportRoot(data)
  const reportData = getReportData(data)
  const account = getAccount(data)

  return (
    root?.username ||
    account?.username ||
    reportData?.username ||
    'Unknown'
  )
}

const getReportId = (data) => {
  const root = getReportRoot(data)

  return (
    root?.report_id ??
    root?.id ??
    'N/A'
  )
}

const getPredictedCategory = (data) => {
  const root = getReportRoot(data)
  const reportData = getReportData(data)
  const prediction = getPrediction(data)

  return (
    root?.predicted_class ||
    reportData?.fake_engagement?.predicted_class ||
    reportData?.engagement_prediction?.predicted_class ||
    reportData?.predicted_category ||
    prediction?.predicted_category ||
    prediction?.predicted_class ||
    'Not Available'
  )
}

const getConfidenceScore = (data) => {
  const root = getReportRoot(data)
  const reportData = getReportData(data)
  const prediction = getPrediction(data)

  const category = getPredictedCategory(data)

  const directScore =
    root?.confidence_score ??
    reportData?.confidence_score ??
    prediction?.confidence_score

  if (directScore !== null && directScore !== undefined) {
    return directScore
  }

  if (
    prediction?.fraud_probability !== undefined ||
    prediction?.non_fraud_probability !== undefined
  ) {
    return String(category).toLowerCase() === 'fraud'
      ? prediction.fraud_probability
      : prediction.non_fraud_probability
  }

  return (
    prediction?.confidence_scores?.[category] ??
    null
  )
}

const getConfidenceScores = (data) => {
  const prediction = getPrediction(data)
  const reportData = getReportData(data)

  if (
    prediction?.fraud_probability !== undefined ||
    prediction?.non_fraud_probability !== undefined
  ) {
    return {
      Fraud: prediction.fraud_probability ?? null,
      'Non-Fraud': prediction.non_fraud_probability ?? null,
    }
  }

  return (
    prediction?.confidence_scores ||
    reportData?.confidence_scores ||
    {}
  )
}

const getRiskAssessment = (data) => {
  const root = getReportRoot(data)
  const reportData = getReportData(data)

  return (
    reportData?.risk_assessment ||
    root?.risk_assessment ||
    {}
  )
}

const getCreatedAt = (data) => {
  const root = getReportRoot(data)

  return (
    root?.created_at ||
    root?.date ||
    new Date().toISOString()
  )
}

const getStatus = (data) => {
  const root = getReportRoot(data)

  return (
    root?.status ||
    root?.report_status ||
    'Completed'
  )
}

// ==================================================
// REPORT TYPE IDENTIFICATION
// ==================================================

const getAnalysisType = (data) => {
  const root = getReportRoot(data)
  const reportData = getReportData(data)
  const summary = getDetectionSummary(data)

  const reportTitle = String(
    root?.report_title || ''
  ).toLowerCase()

  const engagementStatus = String(
    reportData?.fake_engagement?.status ||
    summary?.fake_engagement?.status ||
    ''
  ).toLowerCase()

  // Identify Fake Engagement independently.
  if (
    reportTitle.includes('fake engagement') ||
    reportTitle.includes('engagement') ||
    engagementStatus === 'completed'
  ) {
    return 'engagement'
  }

  const type = String(
    root?.analysis_type ||
    reportData?.analysis_type ||
    root?.report_type ||
    reportData?.report_type ||
    'unknown'
  ).toLowerCase()

  if (type.includes('engagement')) {
    return 'engagement'
  }

  if (
    type.includes('bot') ||
    type.includes('detection')
  ) {
    return 'detection'
  }

  if (
    type.includes('account') ||
    type.includes('classification')
  ) {
    return 'account'
  }

  return type
}

const getReportTypeLabel = (type) => {
  return REPORT_TYPES[type] || 'Analysis'
}

// ==================================================
// MODULE STATUS
// ==================================================

const getModuleRows = (data) => {
  const summary = getDetectionSummary(data)

  return Object.entries(MODULE_LABELS).map(([key, label]) => {
    const module = summary?.[key] || {}

    const status = module.status || 'Not Run'

    return {
      key,
      label,
      status,

      result:
        module.predicted_class ||
        module.predicted_category ||
        module.result ||
        module.prediction ||
        (
          module.is_bot !== undefined
            ? (module.is_bot ? 'Bot' : 'Not Bot')
            : '—'
        ),

      confidence:
        module.confidence ??
        module.fraud_probability ??
        module.confidence_score ??
        null,
    }
  })
}

const getModuleStatusClass = (status) => {
  const value = String(status).toLowerCase()

  if (value === 'completed') return 'success'
  if (value === 'failed') return 'warning'

  return 'neutral'
}

const getRiskScore = (data) => {
  const risk = getRiskAssessment(data)

  return (
    risk?.overall_risk_score ??
    risk?.risk_score ??
    null
  )
}

const getRiskClassification = (data) => {
  const root = getReportRoot(data)
  const risk = getRiskAssessment(data)

  return (
    risk?.risk_classification ||
    risk?.classification ||
    root?.overall_risk ||
    'Not Available'
  )
}

// ==================================================
// NORMALIZE BACKEND REPORT
// ==================================================

const normalizeReport = (item, index) => {
  const reportId =
    item?.report_id ??
    item?.id ??
    `backend-${index}`

  return {
    id: reportId,
    at: getCreatedAt(item),
    username: getUsername(item),
    predictedCategory: getPredictedCategory(item),
    confidenceScore: getConfidenceScore(item),
    confidenceScores: getConfidenceScores(item),
    risk: getRiskClassification(item),
    status: getStatus(item),
    type: getAnalysisType(item),
    response: item,
    isBackend: true,
  }
}

// ==================================================
// FORMATTING
// ==================================================

const formatPercentage = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return 'Not Available'
  }

  const number = Number(value)

  if (!Number.isFinite(number)) {
    return 'Not Available'
  }

  return `${number.toFixed(2)}%`
}

const formatRiskScore = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return 'Not Available'
  }

  const number = Number(value)

  if (!Number.isFinite(number)) {
    return 'Not Available'
  }

  return `${number.toFixed(2)}`
}

const getConfidenceRows = (data) => {
  const scores = getConfidenceScores(data)

  if (Object.keys(scores).length > 0) {
    return Object.entries(scores).map(([label, score]) => ({
      key: label,
      label,
      score,
    }))
  }

  return CLASS_LABELS.map((label) => ({
    key: label,
    label,
    score: null,
  }))
}

// ==================================================
// BADGES
// ==================================================

const getCategoryBadgeClass = (category) => {
  const normalized = String(category).toLowerCase()

  if (normalized === 'real' || normalized === 'non-fraud') {
    return 'success'
  }

  if (
    ['bot', 'scam', 'spam', 'fraud'].includes(normalized)
  ) {
    return 'warning'
  }

  return 'neutral'
}

const getStatusBadgeClass = (status) => {
  return String(status).toLowerCase() === 'completed'
    ? 'success'
    : 'neutral'
}

const getRiskBadgeClass = (risk) => {
  const value = String(risk).toLowerCase()

  if (value === 'high') return 'high'
  if (value === 'medium') return 'medium'
  if (value === 'low') return 'low'

  return 'neutral'
}

// ==================================================
// PDF EXPORT
// ==================================================

const generateProfessionalPDF = (report, details = null) => {
  const source = details || report?.response || {}

  const username = getUsername(source)
  const reportId = getReportId(source)
  const category = getPredictedCategory(source)
  const confidence = getConfidenceScore(source)
  const confidenceRows = getConfidenceRows(source)
  const createdAt = getCreatedAt(source)
  const status = getStatus(source)
  const account = getAccount(source)

  const reportType = getAnalysisType(source)
  const reportTypeLabel = getReportTypeLabel(reportType)

  const moduleRows = getModuleRows(source)
  const riskScore = getRiskScore(source)
  const riskClassification = getRiskClassification(source)
  const riskAssessment = getRiskAssessment(source)

  const reportData = getReportData(source)
  const engagement = getEngagementResult(source)

  const doc = new jsPDF()

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 15

  doc.setFillColor(...PDF_HEADER)
  doc.rect(0, 0, pageWidth, 42, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('InfluenceGuard AI', margin, 17)

  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text(`${reportTypeLabel} Report`, margin, 27)

  doc.setFontSize(9)
  doc.text(`Report ID: ${reportId}`, margin, 35)

  doc.text(
    `Generated: ${dateLabel(createdAt)}`,
    pageWidth - margin,
    35,
    { align: 'right' },
  )

  let y = 53

  doc.setTextColor(30, 41, 59)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('Account Information', margin, y)

  y += 5

  autoTable(doc, {
    startY: y,
    head: [['Username', 'Followers', 'Following', 'Posts']],
    body: [[
      username,
      String(account?.followers ?? 'N/A'),
      String(account?.following ?? 'N/A'),
      String(account?.posts ?? 'N/A'),
    ]],
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 4 },
    headStyles: {
      fillColor: PDF_PRIMARY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    margin: { left: margin, right: margin },
  })

  y = doc.lastAutoTable.finalY + 12

  // Engagement-specific prediction details
  if (reportType === 'engagement') {
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text('Fake Engagement Prediction', margin, y)

    y += 5

    autoTable(doc, {
      startY: y,
      head: [[
        'Predicted Result',
        'Fraud Probability',
        'Non-Fraud Probability',
      ]],
      body: [[
        engagement?.predicted_class || category,
        formatPercentage(engagement?.fraud_probability),
        formatPercentage(engagement?.non_fraud_probability),
      ]],
      theme: 'grid',
      styles: {
        fontSize: 9,
        cellPadding: 5,
        halign: 'center',
      },
      headStyles: {
        fillColor: PDF_PRIMARY,
        textColor: [255, 255, 255],
      },
      margin: { left: margin, right: margin },
    })

    y = doc.lastAutoTable.finalY + 10

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')

    const modelText = [
      `Model: ${engagement?.model || 'BON Engagement Fraud Model'}`,
      `Features used: ${engagement?.features_used ?? 16}`,
      `Dataset: ${reportData?.demo_dataset?.data_basis || 'BON dataset'}`,
    ]

    modelText.forEach((line) => {
      doc.text(line, margin, y)
      y += 6
    })

    y += 5
  } else {
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text('ML Classification', margin, y)

    y += 5

    autoTable(doc, {
      startY: y,
      head: [[
        'Predicted Category',
        'Model Confidence',
        'Report Status',
      ]],
      body: [[
        category,
        formatPercentage(confidence),
        status,
      ]],
      theme: 'grid',
      styles: {
        fontSize: 10,
        cellPadding: 5,
        halign: 'center',
      },
      headStyles: {
        fillColor: PDF_PRIMARY,
        textColor: [255, 255, 255],
      },
      margin: { left: margin, right: margin },
    })

    y = doc.lastAutoTable.finalY + 12
  }

  if (y > 230) {
    doc.addPage()
    y = 20
  }

  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(
    reportType === 'engagement'
      ? 'Model Probabilities'
      : 'Model Confidence Scores',
    margin,
    y,
  )

  y += 5

  autoTable(doc, {
    startY: y,
    head: [['Category', 'Probability / Confidence']],
    body: confidenceRows.map((row) => [
      row.label,
      formatPercentage(row.score),
    ]),
    theme: 'striped',
    styles: { fontSize: 10, cellPadding: 5 },
    headStyles: {
      fillColor: PDF_PRIMARY,
      textColor: [255, 255, 255],
    },
    margin: { left: margin, right: margin },
  })

  y = doc.lastAutoTable.finalY + 12

  if (y > 230) {
    doc.addPage()
    y = 20
  }

  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('Detection Summary', margin, y)

  y += 5

  autoTable(doc, {
    startY: y,
    head: [[
      'Detection Module',
      'Status',
      'Result',
      'Confidence',
    ]],
    body: moduleRows.map((row) => [
      row.label,
      row.status,
      row.result,
      row.confidence === null
        ? 'N/A'
        : formatPercentage(row.confidence),
    ]),
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 4 },
    headStyles: {
      fillColor: PDF_PRIMARY,
      textColor: [255, 255, 255],
    },
    margin: { left: margin, right: margin },
  })

  y = doc.lastAutoTable.finalY + 12

  if (y > 235) {
    doc.addPage()
    y = 20
  }

  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('Risk Assessment', margin, y)

  y += 5

  autoTable(doc, {
    startY: y,
    head: [['Overall Risk Score', 'Risk Classification']],
    body: [[
      formatRiskScore(riskScore),
      riskClassification,
    ]],
    theme: 'grid',
    styles: {
      fontSize: 10,
      cellPadding: 5,
      halign: 'center',
    },
    headStyles: {
      fillColor: PDF_PRIMARY,
      textColor: [255, 255, 255],
    },
    margin: { left: margin, right: margin },
  })

  y = doc.lastAutoTable.finalY + 8

  if (riskAssessment?.reason) {
    const lines = doc.splitTextToSize(
      String(riskAssessment.reason),
      pageWidth - margin * 2,
    )

    if (y + lines.length * 5 > pageHeight - 20) {
      doc.addPage()
      y = 20
    }

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text(lines, margin, y)
  }

  const pageCount = doc.internal.getNumberOfPages()

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(120, 120, 120)

    doc.text(
      'InfluenceGuard AI | Analysis Report',
      margin,
      pageHeight - 8,
    )

    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth - margin,
      pageHeight - 8,
      { align: 'right' },
    )
  }

  doc.save(`InfluenceGuard-Report-${reportId}.pdf`)
}

// ==================================================
// REPORTS PAGE
// ==================================================

export default function Reports() {
  const [backendReports, setBackendReports] = useState([])
  const [fetching, setFetching] = useState(true)
  const [fetchError, setFetchError] = useState('')

  const [tab, setTab] = useState('all')
  const [view, setView] = useState(null)

  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')

  const [exportingId, setExportingId] = useState(null)

  // FETCH REPORTS

  const fetchBackendReports = useCallback(async () => {
    setFetching(true)
    setFetchError('')

    try {
      const data = await getReports()

      const formattedData = getReportArray(data).map(
        (item, index) => normalizeReport(item, index),
      )

      setBackendReports(formattedData)
    } catch (err) {
      console.error('Backend reports error:', err)

      setFetchError(
        err.message || 'Failed to fetch reports.',
      )

      setBackendReports([])
    } finally {
      setFetching(false)
    }
  }, [])

  useEffect(() => {
    fetchBackendReports()
  }, [fetchBackendReports])

  // FILTER REPORTS

  const rows = backendReports.filter((report) => {
    if (tab === 'all') return true
    if (tab === 'account') return report.type === 'account'
    if (tab === 'detection') return report.type === 'detection'
    if (tab === 'engagement') return report.type === 'engagement'

    return false
  })

  // VIEW REPORT

  const handleView = async (report) => {
    setView(report)
    setDetailsError('')
    setDetailsLoading(false)

    if (!report.isBackend) return

    setDetailsLoading(true)

    try {
      const details = await getReportDetails(report.id)

      setView((previous) => {
        if (!previous || previous.id !== report.id) {
          return previous
        }

        return {
          ...previous,
          details,
        }
      })
    } catch (err) {
      console.error('Report details error:', err)

      setDetailsError(
        err.message || 'Unable to fetch report details.',
      )
    } finally {
      setDetailsLoading(false)
    }
  }

  // EXPORT PDF

  const handleExport = async (report) => {
    setExportingId(report.id)

    try {
      let details =
        report.details ||
        report.response ||
        {}

      if (report.isBackend) {
        try {
          const fetchedDetails = await getReportDetails(report.id)

          if (fetchedDetails) {
            details = fetchedDetails
          }
        } catch (detailsError) {
          console.warn(
            'Using available report data for PDF.',
            detailsError,
          )
        }
      }

      generateProfessionalPDF(report, details)
    } catch (err) {
      console.error('PDF export error:', err)

      alert(
        `PDF download failed: ${err.message || 'Unknown error'}`,
      )
    } finally {
      setExportingId(null)
    }
  }

  // CURRENT REPORT DATA

  const reportSource =
    view?.details ||
    view?.response ||
    {}

  const reportAccount = view
    ? getUsername(reportSource)
    : 'Unknown'

  const reportId = view
    ? getReportId(reportSource)
    : 'N/A'

  const predictedCategory = view
    ? getPredictedCategory(reportSource)
    : 'Not Available'

  const confidence = view
    ? getConfidenceScore(reportSource)
    : null

  const confidenceRows = view
    ? getConfidenceRows(reportSource)
    : []

  const reportStatus = view
    ? getStatus(reportSource)
    : 'Completed'

  const reportCreatedAt = view
    ? getCreatedAt(reportSource)
    : null

  const account = view
    ? getAccount(reportSource)
    : {}

  const reportType = view
    ? getAnalysisType(reportSource)
    : 'unknown'

  const moduleRows = view
    ? getModuleRows(reportSource)
    : []

  const riskScore = view
    ? getRiskScore(reportSource)
    : null

  const riskClassification = view
    ? getRiskClassification(reportSource)
    : 'Not Available'

  const riskAssessment = view
    ? getRiskAssessment(reportSource)
    : {}

  const engagement = view
    ? getEngagementResult(reportSource)
    : {}

  const reportData = view
    ? getReportData(reportSource)
    : {}

  // ==================================================
  // JSX
  // ==================================================

  return (
    <div className="page-stack">

      {/* REPORTS TABLE */}

      <section className="panel">

        <div className="panel-heading">

          <div className="tabs flat">

            {[
              ['all', 'All Reports'],
              ['account', 'Account Reports'],
              ['detection', 'Detection Reports'],
              ['engagement', 'Engagement Reports'],
            ].map(([key, label]) => (
              <button
                key={key}
                className={tab === key ? 'on' : ''}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}

          </div>

          <div className="row-gap">

            <button
              className="view-all"
              onClick={fetchBackendReports}
              disabled={fetching}
            >
              <RefreshCw size={14} />
              {fetching ? 'Refreshing...' : 'Refresh'}
            </button>

          </div>

        </div>

        {fetchError && (
          <div className="form-error">
            {fetchError}
          </div>
        )}

        <div className="table-wrap">

          <table>

            <thead>
              <tr>
                <th>Date</th>
                <th>Account</th>
                <th>Predicted Category</th>
                <th>Confidence</th>
                <th>Risk</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {fetching ? (

                <tr>
                  <td colSpan="7" className="empty-row">
                    Loading reports from database...
                  </td>
                </tr>

              ) : rows.length > 0 ? (

                rows.map((report) => (

                  <tr key={report.id}>

                    <td>{dateLabel(report.at)}</td>

                    <td>
                      <strong>{report.username}</strong>
                    </td>

                    <td>
                      <span
                        className={`report-result-badge ${getCategoryBadgeClass(report.predictedCategory)}`}
                      >
                        {report.predictedCategory}
                      </span>
                    </td>

                    <td>
                      {formatPercentage(report.confidenceScore)}
                    </td>

                    <td>
                      <span
                        className={`risk-badge ${getRiskBadgeClass(report.risk)}`}
                      >
                        {report.risk}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`report-result-badge ${getStatusBadgeClass(report.status)}`}
                      >
                        {report.status}
                      </span>
                    </td>

                    <td>
                      <div className="row-gap">

                        <button
                          className="view-all"
                          onClick={() => handleView(report)}
                          title="View report"
                        >
                          <Eye size={14} />
                          View
                        </button>

                        <button
                          className="view-all"
                          onClick={() => handleExport(report)}
                          disabled={exportingId === report.id}
                          title="Download PDF"
                        >
                          <FileDown size={14} />
                          {exportingId === report.id
                            ? 'Downloading...'
                            : 'PDF'}
                        </button>

                      </div>
                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="7" className="empty-row">
                    No reports found for this category.
                    {tab === 'account'
                      ? ' Analyze an account first to generate a report.'
                      : ' Complete an analysis in this module to generate a report.'}
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </section>

      {/* REPORT DETAILS MODAL */}

      {view && (

        <div
          className="modal-back"
          onClick={() => setView(null)}
        >

          <div
            className="modal report-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* HEADER */}

            <div className="report-header">

              <div className="report-header-title">

                <div className="report-logo">
                  <ShieldCheck size={24} />
                </div>

                <div>

                  <h2>
                    {getReportTypeLabel(reportType)} Report
                  </h2>

                  <p>
                    Account: <strong>{reportAccount}</strong>
                  </p>

                </div>

              </div>

              <button
                className="icon-button"
                onClick={() => setView(null)}
              >
                <X size={18} />
              </button>

            </div>

            {/* REPORT META */}

            <div className="report-meta">

              <span>
                <FileText size={14} />
                Report ID: {reportId}
              </span>

              <span>
                Generated: {dateLabel(reportCreatedAt || view.at)}
              </span>

            </div>

            {detailsLoading && (
              <div className="empty-row">
                Loading report details...
              </div>
            )}

            {detailsError && (
              <div className="form-error">
                {detailsError}
              </div>
            )}

            {!detailsLoading && (

              <div className="professional-report">

                {/* ACCOUNT INFORMATION */}

                <section className="report-block">

                  <div className="report-section-title">

                    <div className="report-section-icon">
                      <Activity size={18} />
                    </div>

                    <div>
                      <h3>Account Information</h3>
                      <p>Dataset account details</p>
                    </div>

                  </div>

                  <div className="report-information-grid">

                    <div className="report-information-item">
                      <span>Username</span>
                      <strong>{reportAccount}</strong>
                    </div>

                    <div className="report-information-item">
                      <span>Followers</span>
                      <strong>{account?.followers ?? 'N/A'}</strong>
                    </div>

                    <div className="report-information-item">
                      <span>Following</span>
                      <strong>{account?.following ?? 'N/A'}</strong>
                    </div>

                    <div className="report-information-item">
                      <span>Posts</span>
                      <strong>{account?.posts ?? 'N/A'}</strong>
                    </div>

                  </div>

                  {reportData?.demo_dataset && (
                    <div className="report-module-note">
                      Dataset Profile: {reportData.demo_dataset.profile_id}
                      {' | '}
                      {reportData.demo_dataset.archetype}
                    </div>
                  )}

                </section>

                {/* ML CLASSIFICATION */}

                {reportType === 'engagement' ? (

                  <section className="report-risk-overview">

                    <div className="report-risk-card">

                      <div className="report-risk-icon">
                        <ShieldCheck size={20} />
                      </div>

                      <div>
                        <span className="report-label">
                          Engagement Prediction
                        </span>

                        <div className="report-score">
                          {engagement?.predicted_class || predictedCategory}
                        </div>

                        <span
                          className={`report-result-badge ${getCategoryBadgeClass(engagement?.predicted_class || predictedCategory)}`}
                        >
                          {engagement?.predicted_class || predictedCategory}
                        </span>
                      </div>

                    </div>

                    <div className="report-stat-card">

                      <span className="report-label">
                        Fraud Probability
                      </span>

                      <strong>
                        {formatPercentage(engagement?.fraud_probability)}
                      </strong>

                      <span className="report-stat-caption">
                        Model fraud probability
                      </span>

                    </div>

                    <div className="report-stat-card">

                      <span className="report-label">
                        Non-Fraud Probability
                      </span>

                      <strong>
                        {formatPercentage(engagement?.non_fraud_probability)}
                      </strong>

                      <span className="report-stat-caption">
                        Model non-fraud probability
                      </span>

                    </div>

                  </section>

                ) : (

                  <section className="report-risk-overview">

                    <div className="report-risk-card">

                      <div className="report-risk-icon">
                        <ShieldCheck size={20} />
                      </div>

                      <div>
                        <span className="report-label">
                          Predicted Category
                        </span>

                        <div className="report-score">
                          {predictedCategory}
                        </div>

                        <span
                          className={`report-result-badge ${getCategoryBadgeClass(predictedCategory)}`}
                        >
                          {predictedCategory}
                        </span>
                      </div>

                    </div>

                    <div className="report-stat-card">

                      <span className="report-label">
                        Model Confidence
                      </span>

                      <strong>
                        {formatPercentage(confidence)}
                      </strong>

                      <span className="report-stat-caption">
                        Predicted category probability
                      </span>

                    </div>

                    <div className="report-stat-card">

                      <span className="report-label">
                        Report Status
                      </span>

                      <strong>{reportStatus}</strong>

                      <span className="report-stat-caption">
                        Analysis status
                      </span>

                    </div>

                  </section>

                )}

                {/* ENGAGEMENT MODEL INFORMATION */}

                {reportType === 'engagement' && (

                  <section className="report-block">

                    <div className="report-section-title">

                      <div className="report-section-icon">
                        <Activity size={18} />
                      </div>

                      <div>
                        <h3>Model Information</h3>
                        <p>Trained BON engagement model details</p>
                      </div>

                    </div>

                    <div className="report-information-grid">

                      <div className="report-information-item">
                        <span>Model</span>
                        <strong>
                          {engagement?.model || 'BON Engagement Fraud Model'}
                        </strong>
                      </div>

                      <div className="report-information-item">
                        <span>Features Used</span>
                        <strong>{engagement?.features_used ?? 16}</strong>
                      </div>

                      <div className="report-information-item">
                        <span>Dataset</span>
                        <strong>BON Dataset</strong>
                      </div>

                      <div className="report-information-item">
                        <span>Data Type</span>
                        <strong>Demo Dataset</strong>
                      </div>

                    </div>

                  </section>

                )}

                {/* CONFIDENCE SUMMARY */}

                <section className="report-block">

                  <div className="report-section-title">

                    <div className="report-section-icon">
                      <Activity size={18} />
                    </div>

                    <div>
                      <h3>
                        {reportType === 'engagement'
                          ? 'Model Probabilities'
                          : 'Model Confidence Scores'}
                      </h3>

                      <p>
                        Probability assigned by the trained classification model
                      </p>
                    </div>

                  </div>

                  <div className="report-table-wrap">

                    <table className="professional-report-table">

                      <thead>
                        <tr>
                          <th>Category</th>
                          <th>Confidence / Probability</th>
                        </tr>
                      </thead>

                      <tbody>

                        {confidenceRows.map((row) => (

                          <tr key={row.key}>
                            <td>
                              <strong>{row.label}</strong>
                            </td>

                            <td>
                              {formatPercentage(row.score)}
                            </td>
                          </tr>

                        ))}

                      </tbody>

                    </table>

                  </div>

                </section>

                {/* DETECTION SUMMARY */}

                <section className="report-block">

                  <div className="report-section-title">

                    <div className="report-section-icon">
                      <Activity size={18} />
                    </div>

                    <div>
                      <h3>Detection Summary</h3>
                      <p>
                        Execution status of analysis modules
                      </p>
                    </div>

                  </div>

                  <div className="report-table-wrap">

                    <table className="professional-report-table">

                      <thead>
                        <tr>
                          <th>Detection Module</th>
                          <th>Status</th>
                          <th>Result</th>
                          <th>Confidence</th>
                        </tr>
                      </thead>

                      <tbody>

                        {moduleRows.map((module) => (

                          <tr key={module.key}>

                            <td>
                              <strong>{module.label}</strong>
                            </td>

                            <td>
                              <span
                                className={`report-result-badge ${getModuleStatusClass(module.status)}`}
                              >
                                {module.status}
                              </span>
                            </td>

                            <td>{module.result}</td>

                            <td>
                              {module.confidence === null
                                ? 'N/A'
                                : formatPercentage(module.confidence)}
                            </td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  </div>

                  <div className="report-module-note">
                    <Clock size={15} />
                    Modules marked Not Run were not executed as part of this analysis.
                  </div>

                </section>

                {/* RISK ASSESSMENT */}

                <section className="report-block">

                  <div className="report-section-title">

                    <div className="report-section-icon">
                      <AlertTriangle size={18} />
                    </div>

                    <div>
                      <h3>Risk Assessment</h3>
                      <p>
                        Risk assessment returned by the backend
                      </p>
                    </div>

                  </div>

                  <div className="report-assessment">

                    <div className="report-assessment-score">
                      <span>Overall Risk Score</span>
                      <strong>{formatRiskScore(riskScore)}</strong>
                    </div>

                    <div className="report-assessment-description">

                      <span className="report-label">
                        Risk Classification
                      </span>

                      <span
                        className={`report-risk-badge ${getRiskBadgeClass(riskClassification)}`}
                      >
                        {riskClassification}
                      </span>

                      <p>
                        {riskAssessment?.reason ||
                          'A separate risk calculation is not currently available from the backend.'}
                      </p>

                    </div>

                  </div>

                </section>

                {/* REPORT INFORMATION */}

                <section className="report-block">

                  <div className="report-section-title">

                    <div className="report-section-icon">
                      <FileText size={18} />
                    </div>

                    <div>
                      <h3>Report Information</h3>
                      <p>Saved report details</p>
                    </div>

                  </div>

                  <div className="report-information-grid">

                    <div className="report-information-item">
                      <span>Report ID</span>
                      <strong>{reportId}</strong>
                    </div>

                    <div className="report-information-item">
                      <span>Account</span>
                      <strong>{reportAccount}</strong>
                    </div>

                    <div className="report-information-item">
                      <span>Report Type</span>
                      <strong>{getReportTypeLabel(reportType)}</strong>
                    </div>

                    <div className="report-information-item">
                      <span>Predicted Category</span>
                      <strong>{predictedCategory}</strong>
                    </div>

                    <div className="report-information-item">
                      <span>Model Confidence</span>
                      <strong>{formatPercentage(confidence)}</strong>
                    </div>

                    <div className="report-information-item">
                      <span>Report Status</span>
                      <strong>{reportStatus}</strong>
                    </div>

                    <div className="report-information-item">
                      <span>Created Date</span>
                      <strong>{dateLabel(reportCreatedAt)}</strong>
                    </div>

                  </div>

                </section>

                {/* CONCLUSION */}

                <section className="report-conclusion">

                  <div className="report-conclusion-icon">
                    <ShieldCheck size={20} />
                  </div>

                  <div>

                    <h3>Conclusion</h3>

                    {reportType === 'engagement' ? (

                      <p>
                        The BON Engagement Fraud Model classified
                        this account as{' '}
                        <strong>{predictedCategory}</strong>.
                        Fraud probability:{' '}
                        <strong>
                          {formatPercentage(engagement?.fraud_probability)}
                        </strong>.
                        Non-fraud probability:{' '}
                        <strong>
                          {formatPercentage(engagement?.non_fraud_probability)}
                        </strong>.
                        These are model probabilities, not independent
                        Fake Followers or Fake Likes detector results.
                      </p>

                    ) : (

                      <p>
                        The trained machine learning model classified
                        this account as{' '}
                        <strong>{predictedCategory}</strong> with{' '}
                        <strong>{formatPercentage(confidence)}</strong>{' '}
                        confidence. These are model classification
                        probabilities, not separate detector results.
                      </p>

                    )}

                  </div>

                </section>

                {/* DISCLAIMER */}

                <div className="report-disclaimer">
                  <strong>Disclaimer:</strong>{' '}
                  This report summarizes the dataset-based
                  machine learning prediction. It does not independently
                  verify live Instagram account activity.
                </div>

              </div>

            )}

            {/* MODAL ACTIONS */}

            <div className="report-modal-actions">

              <button
                className="primary-btn small"
                onClick={() => handleExport(view)}
                disabled={exportingId === view.id}
              >
                <FileDown size={14} />

                {exportingId === view.id
                  ? 'Downloading...'
                  : 'Download PDF'}
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  )
}





