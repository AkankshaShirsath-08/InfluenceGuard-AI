import { useState } from 'react'
import { API_BASE_URL } from '../utils/constants'
import { getDashboardSummary } from '../services/detectionService'
import { useResults } from '../context/ResultsContext'
import { useAuth } from '../context/AuthContext'

const TABS = [
  ['general', 'General Settings'],
  ['notifications', 'Notifications'],
  ['api', 'API Access'],
]

const initials = (n = '') =>
  n.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

function Toggle({ label, k, disabled }) {
  const [on, setOn] = useState(() => {
    try {
      return (localStorage.getItem(`ig_${k}`) ?? '1') === '1'
    } catch {
      return true
    }
  })

  const flip = () => {
    const v = !on
    setOn(v)
    try {
      localStorage.setItem(`ig_${k}`, v ? '1' : '0')
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="toggle-row">
      <span>{label}</span>
      <button
        type="button"
        className={`toggle ${on ? 'on' : ''}`}
        onClick={flip}
        disabled={disabled}
      >
        <i />
      </button>
    </div>
  )
}

export default function Settings() {
  const { profile: base, clearData, history, reports } = useResults()
  const { user, updateUserProfile } = useAuth()

  const profile = {
    ...base,
    name: user?.full_name || user?.name || user?.username || base.name,
    username: user?.username || '',
    email: user?.email || base.email,
  }

  const [tab, setTab] = useState('general')
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({
    name: profile.name,
    username: profile.username,
    email: profile.email,
  })
  const [saving, setSaving] = useState(false)
  const [profileMessage, setProfileMessage] = useState(null)
  const [status, setStatus] = useState(null)

  const startEditing = () => {
    setDraft({
      name: profile.name,
      username: profile.username,
      email: profile.email,
    })
    setProfileMessage(null)
    setEditing(true)
  }

  const cancelEditing = () => {
    setEditing(false)
    setProfileMessage(null)
    setDraft({
      name: profile.name,
      username: profile.username,
      email: profile.email,
    })
  }

  const saveProfile = async () => {
    const name = draft.name.trim()
    const username = draft.username.trim()
    const email = draft.email.trim()

    if (!name || !username || !email) {
      setProfileMessage({
        type: 'error',
        text: 'Please fill in all profile fields.',
      })
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setProfileMessage({
        type: 'error',
        text: 'Please enter a valid email address.',
      })
      return
    }

    setSaving(true)
    setProfileMessage(null)

    try {
      await updateUserProfile({ name, username, email })

      setEditing(false)
      setProfileMessage({
        type: 'success',
        text: 'Profile updated successfully.',
      })
    } catch (error) {
      setProfileMessage({
        type: 'error',
        text: error.message || 'Unable to update profile.',
      })
    } finally {
      setSaving(false)
    }
  }

  const test = async () => {
    setStatus({ state: 'testing' })

    try {
      await getDashboardSummary()
      setStatus({ state: 'ok' })
    } catch (e) {
      setStatus({ state: 'fail', message: e.message })
    }
  }

  const show = (name) =>
    ({
      general: ['profile', 'prefs'],
      notifications: ['prefs'],
      api: ['api'],
    }[tab] || []).includes(name)

  return (
    <div className="settings-grid">
      <div className="panel settings-tabs">
        {TABS.map(([k, l]) => (
          <button
            key={k}
            className={tab === k ? 'on' : ''}
            onClick={() => setTab(k)}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="page-stack">
        {show('profile') && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Profile Information</h3>
              </div>

              {!editing ? (
                <button
                  type="button"
                  className="view-all"
                  onClick={startEditing}
                >
                  Edit Profile
                </button>
              ) : (
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    className="view-all"
                    onClick={cancelEditing}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="primary-btn"
                    onClick={saveProfile}
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}
            </div>

            <div className="profile-row">
              <div className="avatar-lg">
                {initials(editing ? draft.name : profile.name)}
              </div>

              {editing ? (
                <div className="form-grid">
                  <label className="fld">
                    <span>Name</span>
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(e) =>
                        setDraft({ ...draft, name: e.target.value })
                      }
                      placeholder="Enter your name"
                    />
                  </label>

                  <label className="fld">
                    <span>Username</span>
                    <input
                      type="text"
                      value={draft.username}
                      onChange={(e) =>
                        setDraft({ ...draft, username: e.target.value })
                      }
                      placeholder="Enter your username"
                    />
                  </label>

                  <label className="fld">
                    <span>Email</span>
                    <input
                      type="email"
                      value={draft.email}
                      onChange={(e) =>
                        setDraft({ ...draft, email: e.target.value })
                      }
                      placeholder="Enter your email"
                    />
                  </label>
                </div>
              ) : (
                <div>
                  <strong>{profile.name}</strong>
                  <p className="muted-text">
                    {profile.username ? `@${profile.username}` : ''}
                  </p>
                  <p className="muted-text">{profile.email}</p>
                </div>
              )}
            </div>

            {profileMessage && (
              <p
                className={
                  profileMessage.type === 'success'
                    ? 'ok-line'
                    : 'form-error'
                }
                style={{ marginTop: 14 }}
              >
                {profileMessage.text}
              </p>
            )}

            <p className="muted-text">
              {user
                ? 'Profile comes from your login account.'
                : 'Profile is stored in this browser only.'}
            </p>
          </section>
        )}

        {show('prefs') && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Preferences</h3>
              </div>
            </div>

            <Toggle label="Email Notifications" k="email" />
            <Toggle label="Real-time Alerts" k="alerts" />
            <Toggle label="Dark Mode" k="dark" />

            <div className="toggle-row">
              <span>
                Saved in this browser: {history.length} analyses, {reports.length} reports
              </span>

              <button
                type="button"
                className="view-all"
                onClick={() => {
                  if (
                    window.confirm(
                      'Clear saved analyses, reports and trend data from this browser?'
                    )
                  ) {
                    clearData()
                  }
                }}
              >
                Clear saved data
              </button>
            </div>
          </section>
        )}

        {show('api') && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Backend Connection</h3>
              </div>
            </div>

            <div className="mini-stats">
              <div>
                <span>API base URL</span>
                <strong>{API_BASE_URL}</strong>
              </div>

              <div>
                <span>Swagger docs</span>
                <strong>
                  <a
                    href={`${API_BASE_URL}/docs`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {API_BASE_URL}/docs
                  </a>
                </strong>
              </div>
            </div>

            <button
              className="primary-btn"
              onClick={test}
              disabled={status?.state === 'testing'}
            >
              {status?.state === 'testing' ? 'Testing...' : 'Test Connection'}
            </button>

            {status?.state === 'ok' && (
              <p className="ok-line">
                Connected - the backend responded.
              </p>
            )}

            {status?.state === 'fail' && (
              <div className="form-error" style={{ marginTop: 14 }}>
                {status.message}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}


// import { useState } from 'react'
// import { API_BASE_URL } from '../utils/constants'
// import { getDashboardSummary } from '../services/detectionService'
// import { useResults } from '../context/ResultsContext'
// import { useAuth } from '../context/AuthContext'

// const TABS = [
//   ['general', 'General Settings'],
//   ['notifications', 'Notifications'],
//   ['api', 'API Access'],
// ]

// const initials = (n = '') =>
//   n.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

// function Toggle({ label, k, disabled }) {
//   const [on, setOn] = useState(() => {
//     try {
//       return (localStorage.getItem(`ig_${k}`) ?? '1') === '1'
//     } catch {
//       return true
//     }
//   })

//   const flip = () => {
//     const v = !on
//     setOn(v)
//     try {
//       localStorage.setItem(`ig_${k}`, v ? '1' : '0')
//     } catch {
//       /* ignore */
//     }
//   }

//   return (
//     <div className="toggle-row">
//       <span>{label}</span>
//       <button
//         type="button"
//         className={`toggle ${on ? 'on' : ''}`}
//         onClick={flip}
//         disabled={disabled}
//       >
//         <i />
//       </button>
//     </div>
//   )
// }

// export default function Settings() {
//   const { profile: base, clearData, history, reports } = useResults()
//   const { user, updateUserProfile } = useAuth()

//   const profile = {
//     ...base,
//     name: user?.name || user?.username || base.name,
//     username: user?.username || '',
//     email: user?.email || base.email,
//   }

//   const [tab, setTab] = useState('general')
//   const [editing, setEditing] = useState(false)
//   const [draft, setDraft] = useState({
//     name: profile.name,
//     username: profile.username,
//     email: profile.email,
//   })
//   const [saving, setSaving] = useState(false)
//   const [profileMessage, setProfileMessage] = useState(null)
//   const [status, setStatus] = useState(null)

//   const startEditing = () => {
//     setDraft({
//       name: profile.name,
//       username: profile.username,
//       email: profile.email,
//     })
//     setProfileMessage(null)
//     setEditing(true)
//   }

//   const cancelEditing = () => {
//     setEditing(false)
//     setProfileMessage(null)
//     setDraft({
//       name: profile.name,
//       username: profile.username,
//       email: profile.email,
//     })
//   }

//   const saveProfile = async () => {
//     const name = draft.name.trim()
//     const username = draft.username.trim()
//     const email = draft.email.trim()

//     if (!name || !username || !email) {
//       setProfileMessage({
//         type: 'error',
//         text: 'Please fill in all profile fields.',
//       })
//       return
//     }

//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
//       setProfileMessage({
//         type: 'error',
//         text: 'Please enter a valid email address.',
//       })
//       return
//     }

//     setSaving(true)
//     setProfileMessage(null)

//     try {
//       await updateUserProfile({ name, username, email })

//       setEditing(false)
//       setProfileMessage({
//         type: 'success',
//         text: 'Profile updated successfully.',
//       })
//     } catch (error) {
//       setProfileMessage({
//         type: 'error',
//         text: error.message || 'Unable to update profile.',
//       })
//     } finally {
//       setSaving(false)
//     }
//   }

//   const test = async () => {
//     setStatus({ state: 'testing' })

//     try {
//       await getDashboardSummary()
//       setStatus({ state: 'ok' })
//     } catch (e) {
//       setStatus({ state: 'fail', message: e.message })
//     }
//   }

//   const show = (name) =>
//     ({
//       general: ['profile', 'prefs'],
//       notifications: ['prefs'],
//       api: ['api'],
//     }[tab] || []).includes(name)

//   return (
//     <div className="settings-grid">
//       <div className="panel settings-tabs">
//         {TABS.map(([k, l]) => (
//           <button
//             key={k}
//             className={tab === k ? 'on' : ''}
//             onClick={() => setTab(k)}
//           >
//             {l}
//           </button>
//         ))}
//       </div>

//       <div className="page-stack">
//         {show('profile') && (
//           <section className="panel">
//             <div className="panel-heading">
//               <div>
//                 <h3>Profile Information</h3>
//               </div>

//               {!editing ? (
//                 <button
//                   type="button"
//                   className="view-all"
//                   onClick={startEditing}
//                 >
//                   Edit Profile
//                 </button>
//               ) : (
//                 <div style={{ display: 'flex', gap: 10 }}>
//                   <button
//                     type="button"
//                     className="view-all"
//                     onClick={cancelEditing}
//                     disabled={saving}
//                   >
//                     Cancel
//                   </button>

//                   <button
//                     type="button"
//                     className="primary-btn"
//                     onClick={saveProfile}
//                     disabled={saving}
//                   >
//                     {saving ? 'Saving...' : 'Save Changes'}
//                   </button>
//                 </div>
//               )}
//             </div>

//             <div className="profile-row">
//               <div className="avatar-lg">
//                 {initials(editing ? draft.name : profile.name)}
//               </div>

//               {editing ? (
//                 <div className="form-grid">
//                   <label className="fld">
//                     <span>Name</span>
//                     <input
//                       type="text"
//                       value={draft.name}
//                       onChange={(e) =>
//                         setDraft({ ...draft, name: e.target.value })
//                       }
//                       placeholder="Enter your name"
//                     />
//                   </label>

//                   <label className="fld">
//                     <span>Username</span>
//                     <input
//                       type="text"
//                       value={draft.username}
//                       onChange={(e) =>
//                         setDraft({ ...draft, username: e.target.value })
//                       }
//                       placeholder="Enter your username"
//                     />
//                   </label>

//                   <label className="fld">
//                     <span>Email</span>
//                     <input
//                       type="email"
//                       value={draft.email}
//                       onChange={(e) =>
//                         setDraft({ ...draft, email: e.target.value })
//                       }
//                       placeholder="Enter your email"
//                     />
//                   </label>
//                 </div>
//               ) : (
//                 <div>
//                   <strong>{profile.name}</strong>
//                   <p className="muted-text">
//                     {profile.username ? `@${profile.username}` : ''}
//                   </p>
//                   <p className="muted-text">{profile.email}</p>
//                 </div>
//               )}
//             </div>

//             {profileMessage && (
//               <p
//                 className={
//                   profileMessage.type === 'success'
//                     ? 'ok-line'
//                     : 'form-error'
//                 }
//                 style={{ marginTop: 14 }}
//               >
//                 {profileMessage.text}
//               </p>
//             )}

//             <p className="muted-text">
//               {user
//                 ? 'Profile comes from your login account.'
//                 : 'Profile is stored in this browser only.'}
//             </p>
//           </section>
//         )}

//         {show('prefs') && (
//           <section className="panel">
//             <div className="panel-heading">
//               <div>
//                 <h3>Preferences</h3>
//               </div>
//             </div>

//             <Toggle label="Email Notifications" k="email" />
//             <Toggle label="Real-time Alerts" k="alerts" />
//             <Toggle label="Dark Mode" k="dark" />

//             <div className="toggle-row">
//               <span>
//                 Saved in this browser: {history.length} analyses, {reports.length} reports
//               </span>

//               <button
//                 type="button"
//                 className="view-all"
//                 onClick={() => {
//                   if (
//                     window.confirm(
//                       'Clear saved analyses, reports and trend data from this browser?'
//                     )
//                   ) {
//                     clearData()
//                   }
//                 }}
//               >
//                 Clear saved data
//               </button>
//             </div>
//           </section>
//         )}

//         {show('api') && (
//           <section className="panel">
//             <div className="panel-heading">
//               <div>
//                 <h3>Backend Connection</h3>
//               </div>
//             </div>

//             <div className="mini-stats">
//               <div>
//                 <span>API base URL</span>
//                 <strong>{API_BASE_URL}</strong>
//               </div>

//               <div>
//                 <span>Swagger docs</span>
//                 <strong>
//                   <a
//                     href={`${API_BASE_URL}/docs`}
//                     target="_blank"
//                     rel="noreferrer"
//                   >
//                     {API_BASE_URL}/docs
//                   </a>
//                 </strong>
//               </div>
//             </div>

//             <button
//               className="primary-btn"
//               onClick={test}
//               disabled={status?.state === 'testing'}
//             >
//               {status?.state === 'testing' ? 'Testing...' : 'Test Connection'}
//             </button>

//             {status?.state === 'ok' && (
//               <p className="ok-line">
//                 Connected - the backend responded.
//               </p>
//             )}

//             {status?.state === 'fail' && (
//               <div className="form-error" style={{ marginTop: 14 }}>
//                 {status.message}
//               </div>
//             )}
//           </section>
//         )}
//       </div>
//     </div>
//   )
// }



