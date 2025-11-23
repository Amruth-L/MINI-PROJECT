import { useEffect, useState } from 'react'
import fetchJson from '../lib/fetchJson'

function ParentProgress({ identifier }) {
  const [progress, setProgress] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeChildEmail, setActiveChildEmail] = useState('')
  const [lookupEmail, setLookupEmail] = useState('')
  const [sosAlerts, setSosAlerts] = useState([])
  const [showSOSModal, setShowSOSModal] = useState(false)
  const [selectedAlert, setSelectedAlert] = useState(null)
  const [shownAlertIds, setShownAlertIds] = useState(new Set())

  // Fetch SOS alerts
  useEffect(() => {
    async function fetchSOSAlerts() {
      try {
        const role = 'parent'
        const data = await fetchJson(
          `/api/sos/alerts?role=${encodeURIComponent(role)}&identifier=${encodeURIComponent(identifier || '')}&status=active`
        )
        if (Array.isArray(data)) {
          setSosAlerts(data)
          // Show modal for new alerts that haven't been shown yet
          const newAlerts = data.filter(alert => !shownAlertIds.has(alert.id))
          if (newAlerts.length > 0 && !showSOSModal) {
            setSelectedAlert(newAlerts[0])
            setShowSOSModal(true)
            setShownAlertIds(prev => new Set([...prev, newAlerts[0].id]))
            // Play alert sound
            try {
              const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OSdTQ8OUKjj8LZjHAY4kdfyzHksBSR3x/DdkEAKFF606euoVRQKRp/g8r5sIQUrgc7y2Yk2CBtpvfDknU0PDlCo4/C2YxwGOJHX8sx5LAUkd8fw3ZBAC')
              audio.play().catch(() => {})
            } catch (e) {
              // Ignore audio errors
            }
          }
        }
      } catch (err) {
        console.error('Error fetching SOS alerts:', err)
      }
    }

    fetchSOSAlerts()
    // Poll for new alerts every 10 seconds
    const interval = setInterval(fetchSOSAlerts, 10000)
    return () => clearInterval(interval)
  }, [identifier, showSOSModal, shownAlertIds])

  // Pre-fill the lookup input with whatever identifier parent used at login
  // Note: Parent identifier is their own email, not the child's email
  // They need to enter the child's email to view progress
  useEffect(() => {
    if (identifier && !lookupEmail) {
      // Don't auto-fetch - parent needs to enter child email
      // Just show a helpful message
    }
  }, [identifier, lookupEmail])

  useEffect(() => {
    if (!activeChildEmail) {
      setProgress([])
      setLoading(false)
      return
    }

    async function fetchProgress() {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchJson(
          `/api/quiz/progress?role=parent&identifier=${encodeURIComponent(activeChildEmail)}`
        )
        console.log('Progress data received:', data)
        if (Array.isArray(data)) {
          setProgress(data)
          if (data.length === 0) {
            console.log('No progress found for:', activeChildEmail)
          }
        } else {
          console.error('Invalid data format:', data)
          setProgress([])
        }
      } catch (err) {
        console.error('Error fetching progress:', err)
        setError(`Failed to load progress: ${err.message || 'Please try again.'}`)
        setProgress([])
      } finally {
        setLoading(false)
      }
    }
    fetchProgress()
  }, [activeChildEmail])

  const handleLookupSubmit = (event) => {
    event.preventDefault()
    const trimmed = lookupEmail.trim().toLowerCase()
    if (!trimmed) {
      setError('Please enter the child email to view progress.')
      return
    }
    setError(null)
    setActiveChildEmail(trimmed)
  }

  const handleClearSelection = () => {
    setActiveChildEmail('')
    setProgress([])
    setError(null)
  }

  // Group by child email (if multiple children in future)
  const groupedByChild = progress.reduce((acc, item) => {
    if (item && item.childEmail) {
      if (!acc[item.childEmail]) {
        acc[item.childEmail] = []
      }
      acc[item.childEmail].push(item)
    }
    return acc
  }, {})
  
  // Debug: Log grouped data
  if (progress.length > 0) {
    console.log('Grouped progress:', groupedByChild)
    console.log('Progress items:', progress)
  }

  const handleAcknowledgeAlert = () => {
    setShowSOSModal(false)
    setSelectedAlert(null)
    // In a full implementation, you'd call an API to acknowledge the alert
  }

  return (
    <div className="space-y-6">
      {/* SOS Alerts Banner */}
      {sosAlerts.length > 0 && (
        <div className="rounded-lg border-2 border-red-600 bg-red-900/20 p-4 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🆘</span>
              <div>
                <h3 className="text-lg font-bold text-red-400">
                  {sosAlerts.length} Active SOS Alert{sosAlerts.length > 1 ? 's' : ''}
                </h3>
                <p className="text-sm text-red-300">
                  {sosAlerts[0]?.child_email || 'A child'} needs immediate help!
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setSelectedAlert(sosAlerts[0])
                setShowSOSModal(true)
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
            >
              View Alert
            </button>
          </div>
        </div>
      )}

      {/* SOS Alert Modal */}
      {showSOSModal && selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm">
          <div className="bg-red-900 rounded-2xl border-4 border-red-600 p-8 max-w-lg mx-4 shadow-2xl">
            <div className="text-center">
              <div className="text-7xl mb-4 animate-bounce">🆘</div>
              <h3 className="text-3xl font-bold text-white mb-2">
                SOS ALERT!
              </h3>
              <p className="text-red-100 mb-4 text-lg">
                {selectedAlert.child_name || selectedAlert.child_email} needs immediate help!
              </p>
              <p className="text-red-200 mb-4">
                {selectedAlert.message}
              </p>
              <p className="text-sm text-red-300 mb-6">
                Time: {new Date(selectedAlert.created_at).toLocaleString()}
              </p>
              <div className="flex gap-4">
                <button
                  onClick={handleAcknowledgeAlert}
                  className="flex-1 px-8 py-3 rounded-lg bg-white text-red-600 font-bold text-lg hover:bg-red-50 transition-colors"
                >
                  Acknowledge Alert
                </button>
                <button
                  onClick={() => setShowSOSModal(false)}
                  className="flex-1 px-8 py-3 rounded-lg bg-slate-800 text-white font-bold text-lg hover:bg-slate-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-6">
        <h3 className="text-lg font-semibold text-slate-100">
          Lookup your child's progress
        </h3>
        <p className="text-sm text-slate-400 mt-1">
          Enter the child&apos;s learning email (e.g. <code>mia.rao@example.com</code>) and we&apos;ll load their Shield 360 quiz history.
        </p>
        <form
          onSubmit={handleLookupSubmit}
          className="mt-4 flex flex-col gap-3 lg:flex-row"
        >
          <input
            type="email"
            value={lookupEmail}
            onChange={(event) => setLookupEmail(event.target.value)}
            placeholder="child@example.com"
            className="flex-1 rounded-lg border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            required
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-primary/90"
            >
              {activeChildEmail ? 'Refresh' : 'View progress'}
            </button>
            {activeChildEmail && (
              <button
                type="button"
                onClick={handleClearSelection}
                className="rounded-lg border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-slate-500"
              >
                Clear
              </button>
            )}
          </div>
        </form>
        <p className="mt-2 text-xs text-slate-500">
          Currently viewing: {activeChildEmail || 'no child selected'}
        </p>
        {error && (
          <p className="mt-3 text-sm text-rose-400">
            {error}
          </p>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-slate-400">Loading your child&apos;s progress…</div>
        </div>
      )}

      {!loading && !activeChildEmail && (
        <div className="rounded-lg bg-slate-900/40 border border-dashed border-slate-800 p-8 text-center text-sm text-slate-400">
          Enter a child email above to fetch their progress report.
        </div>
      )}

      {!loading && activeChildEmail && (progress.length === 0 || Object.keys(groupedByChild).length === 0) && (
        <div className="rounded-lg bg-slate-800 p-8 text-center">
          <p className="text-slate-400 mb-4">
            No quiz attempts found for {activeChildEmail}.
          </p>
          <p className="text-sm text-slate-500 mb-2">
            Encourage them to start their first quiz!
          </p>
          <p className="text-xs text-slate-600 mt-4">
            Tip: Try using a child email like <code className="text-slate-400">mia.rao@example.com</code> or <code className="text-slate-400">vivaan.singh@example.com</code> if you have seeded data.
          </p>
        </div>
      )}

      {!loading && activeChildEmail && progress.length > 0 && Object.keys(groupedByChild).length > 0 && (
        <div className="space-y-8">
          {Object.entries(groupedByChild).map(([email, items]) => (
            <div key={email}>
              <h3 className="text-xl font-bold text-slate-100 mb-4">
                {email}'s Progress
              </h3>
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={`${item.childEmail}-${item.quizTitle}-${item.startedAt}`}
                    className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-6"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="text-lg font-bold text-slate-100 mb-1">
                          {item.quizTitle}
                        </h4>
                        <p className="text-sm text-slate-400">
                          Level {item.level} • Badge: {item.badgeName}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.isCompleted
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}
                      >
                        {item.isCompleted ? 'Completed' : 'In Progress'}
                      </span>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-300">
                          Score
                        </span>
                        <span className="text-lg font-bold text-slate-100">
                          {item.score ?? 0} / {item.totalQuestions ?? 0}
                        </span>
                      </div>
                      <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-teal-500 rounded-full transition-all"
                          style={{ width: `${Math.max(0, Math.min(100, item.percentage ?? 0))}%` }}
                        ></div>
                      </div>
                      <p className="text-sm text-slate-400 mt-2">
                        {item.percentage ?? 0}% correct
                      </p>
                    </div>

                    <div className="text-xs text-slate-500">
                      Started: {new Date(item.startedAt).toLocaleString()}
                      {item.completedAt && (
                        <>
                          {' '}
                          • Completed: {new Date(item.completedAt).toLocaleString()}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ParentProgress
