import { useEffect, useState } from 'react'
import fetchJson from '../lib/fetchJson'

function TeacherProgress({ identifier }) {
  const [progress, setProgress] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sosAlerts, setSosAlerts] = useState([])
  const [showSOSModal, setShowSOSModal] = useState(false)
  const [selectedAlert, setSelectedAlert] = useState(null)
  const [shownAlertIds, setShownAlertIds] = useState(new Set())

  // Fetch SOS alerts
  useEffect(() => {
    async function fetchSOSAlerts() {
      try {
        const role = 'teacher'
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

  useEffect(() => {
    async function fetchProgress() {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchJson(
          `/api/quiz/progress?role=teacher&identifier=${encodeURIComponent(identifier)}`
        )
        setProgress(Array.isArray(data) ? data : [])
      } catch (err) {
        setError('Failed to load progress. Please try again.')
        console.error(err)
        setProgress([])
      } finally {
        setLoading(false)
      }
    }
    fetchProgress()
  }, [identifier])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-slate-400">Loading all students' progress...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-900/20 border border-red-800 p-4 text-red-400">
        {error}
      </div>
    )
  }

  if (progress.length === 0) {
    return (
      <div className="rounded-lg bg-slate-800 p-8 text-center">
        <p className="text-slate-400 mb-4">No quiz attempts found yet.</p>
        <p className="text-sm text-slate-500">
          Students' quiz attempts will appear here once they start taking quizzes.
        </p>
      </div>
    )
  }

  // Group by child email
  const groupedByChild = progress.reduce((acc, item) => {
    if (!acc[item.childEmail]) {
      acc[item.childEmail] = []
    }
    acc[item.childEmail].push(item)
    return acc
  }, {})

  // Calculate statistics
  const totalStudents = Object.keys(groupedByChild).length
  const totalAttempts = progress.length
  const completedAttempts = progress.filter((p) => p.isCompleted).length
  const averageScore =
    progress.length > 0
      ? Math.round(
          progress.reduce((sum, p) => sum + (p.percentage ?? 0), 0) / progress.length
        )
      : 0

  const handleAcknowledgeAlert = () => {
    setShowSOSModal(false)
    setSelectedAlert(null)
    // In a full implementation, you'd call an API to acknowledge the alert
  }

  return (
    <div className="space-y-8">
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
                  {sosAlerts.length === 1 
                    ? `${sosAlerts[0]?.child_email || 'A student'} needs immediate help!`
                    : `${sosAlerts.length} students need immediate help!`
                  }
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
              View Alert{sosAlerts.length > 1 ? 's' : ''}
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
              {sosAlerts.length > 1 && (
                <p className="text-sm text-red-200 mb-4">
                  {sosAlerts.length - 1} more alert{sosAlerts.length - 1 > 1 ? 's' : ''} pending
                </p>
              )}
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

      {/* Statistics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
          <p className="text-sm text-slate-400 mb-1">Total Students</p>
          <p className="text-2xl font-bold text-slate-100">{totalStudents}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
          <p className="text-sm text-slate-400 mb-1">Total Attempts</p>
          <p className="text-2xl font-bold text-slate-100">{totalAttempts}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
          <p className="text-sm text-slate-400 mb-1">Completed</p>
          <p className="text-2xl font-bold text-teal-400">{completedAttempts}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
          <p className="text-sm text-slate-400 mb-1">Average Score</p>
          <p className="text-2xl font-bold text-primary">{averageScore}%</p>
        </div>
      </div>

      {/* Student Progress List */}
      <div>
        <h3 className="text-2xl font-bold text-slate-100 mb-6">
          Student Progress by Child
        </h3>
        <div className="space-y-6">
          {Object.entries(groupedByChild).map(([email, items]) => (
            <div
              key={email}
              className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-6"
            >
              <h4 className="text-lg font-bold text-slate-100 mb-4 pb-4 border-b border-slate-800">
                {email}
              </h4>
              <div className="space-y-4">
                {items.map((item, idx) => (
                  <div
                    key={`${item.childEmail}-${item.quizTitle}-${item.startedAt}-${idx}`}
                    className="rounded-xl border border-slate-800 bg-slate-900/50 p-4"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h5 className="text-base font-bold text-slate-100 mb-1">
                          {item.quizTitle}
                        </h5>
                        <p className="text-xs text-slate-400">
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

                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-slate-300">Score</span>
                        <span className="text-sm font-bold text-slate-100">
                          {item.score ?? 0} / {item.totalQuestions ?? 0} ({item.percentage ?? 0}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-500 rounded-full transition-all"
                          style={{ width: `${Math.max(0, Math.min(100, item.percentage ?? 0))}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500">
                      {new Date(item.startedAt).toLocaleString()}
                      {item.completedAt && (
                        <> • Completed: {new Date(item.completedAt).toLocaleString()}</>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default TeacherProgress

