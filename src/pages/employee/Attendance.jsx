import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../services/supabase'
import { Calendar, CheckCircle, XCircle, Clock } from 'lucide-react'
import { format } from 'date-fns'
import { useNavigate } from 'react-router-dom'

export default function Attendance() {
  const { userProfile } = useAuth()
  const [todayAttendance, setTodayAttendance] = useState(null)
  const [attendanceHistory, setAttendanceHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(true)

  const today = new Date().toISOString().split('T')[0]
  const navigate = useNavigate()

  useEffect(() => {
    fetchTodayAttendance()
    fetchAttendanceHistory()
  }, [])

  const fetchTodayAttendance = async () => {
    if (!userProfile) return
    try {
      const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('user_id', userProfile.id)
        .eq('date', today)
        .single()
      if (error && error.code !== 'PGRST116') throw error
      setTodayAttendance(data || null)
    } catch (error) {
      console.error('Error fetching today attendance:', error)
    }
  }

  const fetchAttendanceHistory = async () => {
    if (!userProfile) return
    setLoadingHistory(true)
    try {
      const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('user_id', userProfile.id)
        .order('date', { ascending: false })
        .limit(30)
      if (error) throw error
      setAttendanceHistory(data || [])
    } catch (error) {
      console.error('Error fetching attendance history:', error)
    } finally { setLoadingHistory(false) }
  }

  const markPresent = async () => {
    if (!userProfile) return
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('attendance')
        .insert({
          user_id: userProfile.id,
          date: today,
          check_in_time: new Date().toISOString(),
          status: 'present',
        })
        .select()
        .single()
      if (error) throw error
      setTodayAttendance(data)
      await fetchAttendanceHistory()
    } catch (error) {
      console.error('Error marking attendance:', error)
      alert('Failed to mark attendance. Please try again.')
    } finally { setLoading(false) }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present': return <CheckCircle className="text-green-400" size={20} />
      case 'absent': return <XCircle className="text-red-400" size={20} />
      case 'late': return <Clock className="text-yellow-400" size={20} />
      default: return null
    }
  }

  const goToLogin = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[#0a0e1e] text-white">
      <div className="max-w-4xl mx-auto p-6 space-y-6">

        {/* HEADER */}
        <div className="bg-[#091127]/50 backdrop-blur-lg rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center shadow-lg">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-400">
              Attendance
            </h1>
            <p className="text-gray-400 mt-1">Welcome, {userProfile?.full_name}</p>
          </div>
          <div className="mt-4 md:mt-0 text-right">
            <p className="text-sm text-gray-500">Today</p>
            <p className="text-lg font-semibold">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
            <button
              onClick={goToLogin}
              className="mt-3 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition shadow-md"
            >
              Return to Login
            </button>
          </div>
        </div>

        {/* MARK PRESENT CARD */}
        <div className="bg-[#091127]/50 backdrop-blur-lg rounded-2xl p-8 text-center shadow-lg">
          {todayAttendance ? (
            <div>
              <CheckCircle className="mx-auto text-green-400 drop-shadow-lg" size={64} />
              <h2 className="text-2xl font-semibold mt-4">Already Marked Present</h2>
              <p className="text-gray-400 mt-1">
                Check-in: {format(new Date(todayAttendance.check_in_time), 'h:mm a')}
              </p>
            </div>
          ) : (
            <div>
              <Calendar className="mx-auto text-cyan-400 drop-shadow-lg" size={64} />
              <h2 className="text-2xl font-semibold mt-4 mb-4">Mark Your Attendance</h2>
              <button
                onClick={markPresent}
                disabled={loading}
                className="bg-cyan-400 hover:bg-cyan-500 text-[#0a0e1e] px-8 py-3 rounded-lg text-lg font-semibold shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Marking...' : 'Mark Present'}
              </button>
            </div>
          )}
        </div>

        {/* ATTENDANCE HISTORY */}
        <div className="bg-[#091127]/50 backdrop-blur-lg rounded-2xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-white mb-4">Recent Attendance</h2>
          {loadingHistory ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400 mx-auto"></div>
            </div>
          ) : attendanceHistory.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No attendance records found</p>
          ) : (
            <div className="space-y-3">
              {attendanceHistory.map(record => (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-4 border border-gray-700 rounded-xl hover:shadow-cyan/50 transition"
                >
                  <div className="flex items-center gap-4">
                    {getStatusIcon(record.status)}
                    <div>
                      <p className="font-medium">{format(new Date(record.date), 'EEEE, MMMM d, yyyy')}</p>
                      {record.check_in_time && (
                        <p className="text-sm text-gray-400">
                          Check-in: {format(new Date(record.check_in_time), 'h:mm a')}
                        </p>
                      )}
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      record.status === 'present'
                        ? 'bg-green-700 text-green-100'
                        : record.status === 'late'
                        ? 'bg-yellow-700 text-yellow-100'
                        : 'bg-red-700 text-red-100'
                    }`}
                  >
                    {record.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
