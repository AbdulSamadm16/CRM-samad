import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabase'
import { Calendar, Filter, Download } from 'lucide-react'
import { format, startOfMonth, endOfMonth } from 'date-fns'

export default function AttendanceReports() {
  const [attendance, setAttendance] = useState([])
  const [employees, setEmployees] = useState([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedEmployee, setSelectedEmployee] = useState('all')
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7))
  const [view, setView] = useState('daily')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEmployees()
  }, [])

  useEffect(() => {
    if (view === 'daily') fetchDailyAttendance()
    else fetchMonthlyAttendance()
  }, [selectedDate, selectedEmployee, selectedMonth, view])

  const fetchEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, full_name, role')
        .neq('role', 'admin')
        .order('full_name')

      if (error) throw error
      setEmployees(data || [])
    } catch (error) {
      console.error('Error fetching employees:', error)
    }
  }

  const fetchDailyAttendance = async () => {
    setLoading(true)
    try {
      let query = supabase.from('attendance').select('*, users(full_name, role)').eq('date', selectedDate)
      if (selectedEmployee !== 'all') query = query.eq('user_id', selectedEmployee)
      const { data, error } = await query.order('check_in_time')
      if (error) throw error
      setAttendance(data || [])
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMonthlyAttendance = async () => {
    setLoading(true)
    try {
      const startDate = startOfMonth(new Date(selectedMonth + '-01'))
      const endDate = endOfMonth(new Date(selectedMonth + '-01'))
      let query = supabase
        .from('attendance')
        .select('*, users(full_name, role)')
        .gte('date', format(startDate, 'yyyy-MM-dd'))
        .lte('date', format(endDate, 'yyyy-MM-dd'))
      if (selectedEmployee !== 'all') query = query.eq('user_id', selectedEmployee)
      const { data, error } = await query.order('date', { ascending: false })
      if (error) throw error
      setAttendance(data || [])
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const getMonthlySummary = () => {
    const summary = {}
    attendance.forEach((record) => {
      const userId = record.user_id
      const userName = record.users?.full_name || 'Unknown'
      if (!summary[userId]) {
        summary[userId] = { name: userName, role: record.users?.role, present: 0, absent: 0, late: 0 }
      }
      summary[userId][record.status] = (summary[userId][record.status] || 0) + 1
    })
    return Object.values(summary)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 text-gray-200">

      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-bold text-cyan-300 tracking-wide drop-shadow-[0_0_10px_cyan]">
          Attendance Reports
        </h1>
        <p className="text-gray-400 mt-1">Track daily and monthly attendance in a clean dashboard view.</p>
      </div>

      {/* View Switch */}
      <div className="flex gap-3 bg-[#111826] border border-cyan-500/20 rounded-xl p-2 w-fit shadow-[0_0_10px_rgba(0,255,255,0.12)]">
        <button
          onClick={() => setView('daily')}
          className={`px-5 py-2 rounded-lg text-sm transition-all ${
            view === 'daily'
              ? 'bg-cyan-500 text-black shadow-[0_0_12px_cyan]'
              : 'text-gray-300 hover:text-cyan-300'
          }`}
        >
          Daily View
        </button>

        <button
          onClick={() => setView('monthly')}
          className={`px-5 py-2 rounded-lg text-sm transition-all ${
            view === 'monthly'
              ? 'bg-cyan-500 text-black shadow-[0_0_12px_cyan]'
              : 'text-gray-300 hover:text-cyan-300'
          }`}
        >
          Monthly View
        </button>
      </div>

      {/* Filter Section */}
      <div className="bg-[#0e1624] border border-cyan-500/20 rounded-xl p-6 shadow-[0_0_12px_rgba(0,255,255,0.12)]">

        <h2 className="text-lg font-semibold text-cyan-300 mb-4">Filters</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Date or Month */}
          {view === 'daily' ? (
            <div>
              <label className="text-sm text-gray-300">Select Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-[#0a0f1a] border border-cyan-500/20 rounded-lg 
                focus:ring-2 focus:ring-cyan-400 text-gray-200"
              />
            </div>
          ) : (
            <div>
              <label className="text-sm text-gray-300">Select Month</label>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-[#0a0f1a] border border-cyan-500/20 rounded-lg 
                focus:ring-2 focus:ring-cyan-400 text-gray-200"
              />
            </div>
          )}

          {/* Employee Filter */}
          <div>
            <label className="text-sm text-gray-300">Employee</label>
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="w-full mt-1 px-3 py-2 bg-[#0a0f1a] border border-cyan-500/20 rounded-lg 
              focus:ring-2 focus:ring-cyan-400 text-gray-200"
            >
              <option value="all">All Employees</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.full_name} ({emp.role})
                </option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Daily View */}
      {view === 'daily' ? (
        <>
          {attendance.length === 0 ? (
            <p className="text-cyan-400">No attendance found.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-cyan-500/20 bg-[#0a0f1a] shadow-lg">
              <table className="w-full text-gray-300">
                <thead className="bg-[#111b2d]">
                  <tr>
                    <th className="py-3 px-4 text-left text-cyan-300">Employee</th>
                    <th className="py-3 px-4 text-left text-cyan-300">Role</th>
                    <th className="py-3 px-4 text-left text-cyan-300">Check-in</th>
                    <th className="py-3 px-4 text-left text-cyan-300">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {attendance.map((record) => (
                    <tr key={record.id} className="border-t border-gray-800 hover:bg-[#112033]">
                      <td className="py-3 px-4">{record.users?.full_name}</td>
                      <td className="py-3 px-4">{record.users?.role}</td>
                      <td className="py-3 px-4">
                        {record.check_in_time ? format(new Date(record.check_in_time), 'h:mm a') : '-'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded text-sm text-black ${
                            record.status === 'present'
                              ? 'bg-green-400'
                              : record.status === 'late'
                              ? 'bg-yellow-400'
                              : 'bg-red-400'
                          }`}
                        >
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        /* Monthly Summary */
        <>
          {attendance.length === 0 ? (
            <p className="text-cyan-400">No records for this month.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-cyan-500/20 bg-[#0a0f1a] shadow-lg">
              <table className="w-full text-gray-300">
                <thead className="bg-[#111b2d]">
                  <tr>
                    <th className="py-3 px-4 text-left text-cyan-300">Employee</th>
                    <th className="py-3 px-4 text-left text-cyan-300">Role</th>
                    <th className="py-3 px-4 text-center text-cyan-300">Present</th>
                    <th className="py-3 px-4 text-center text-cyan-300">Absent</th>
                    <th className="py-3 px-4 text-center text-cyan-300">Late</th>
                    <th className="py-3 px-4 text-center text-cyan-300">Total Days</th>
                  </tr>
                </thead>

                <tbody>
                  {getMonthlySummary().map((summary, idx) => (
                    <tr key={idx} className="border-t border-gray-800 hover:bg-[#112033]">
                      <td className="py-3 px-4">{summary.name}</td>
                      <td className="py-3 px-4">{summary.role}</td>
                      <td className="py-3 px-4 text-center">{summary.present}</td>
                      <td className="py-3 px-4 text-center">{summary.absent}</td>
                      <td className="py-3 px-4 text-center">{summary.late}</td>
                      <td className="py-3 px-4 text-center">
                        {summary.present + summary.absent + summary.late}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

    </div>
  )
}
