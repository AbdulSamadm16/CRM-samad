import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabase'
import { Users, ShoppingCart, DollarSign, Calendar } from 'lucide-react'
import { format, subDays } from 'date-fns'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    todayAttendance: 0,
    totalEmployees: 0,
  })
  const [todayPresent, setTodayPresent] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [revenueData, setRevenueData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      const [customersResult, ordersResult, attendanceResult, employeesResult] = await Promise.all([
        supabase.from('customers').select('id', { count: 'exact', head: true }),
        supabase.from('orders').select('id, total_amount', { count: 'exact', head: true }),
        supabase.from('attendance').select('user_id').eq('date', new Date().toISOString().split('T')[0]).eq('status', 'present'),
        supabase.from('users').select('id', { count: 'exact', head: true }),
      ])

      const totalRevenue = ordersResult.data
        ? ordersResult.data.reduce((sum, order) => sum + (parseFloat(order.total_amount) || 0), 0)
        : 0

      setStats({
        totalCustomers: customersResult.count || 0,
        totalOrders: ordersResult.count || 0,
        totalRevenue,
        todayAttendance: attendanceResult.data?.length || 0,
        totalEmployees: employeesResult.count || 0,
      })

      if (attendanceResult.data) {
        const userIds = attendanceResult.data.map((a) => a.user_id)
        const { data: presentUsers } = await supabase
          .from('users')
          .select('id, full_name, role')
          .in('id', userIds)
        setTodayPresent(presentUsers || [])
      }

      const { data: orders } = await supabase
        .from('orders')
        .select('id, order_number, total_amount, status, created_at')
        .order('created_at', { ascending: false })
        .limit(5)
      setRecentOrders(orders || [])

      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = subDays(new Date(), 6 - i)
        return format(date, 'yyyy-MM-dd')
      })

      const revenuePromises = last7Days.map(async (date) => {
        const { data } = await supabase
          .from('orders')
          .select('total_amount')
          .gte('created_at', date + 'T00:00:00')
          .lt('created_at', date + 'T23:59:59')

        const revenue = data?.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0) || 0
        return {
          date: format(new Date(date), 'MMM d'),
          revenue,
        }
      })

      const revenueChartData = await Promise.all(revenuePromises)
      setRevenueData(revenueChartData)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 bg-[#0b0f17]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3ab7ff]"></div>
      </div>
    )
  }

  const statCards = [
    { title: 'Total Customers', value: stats.totalCustomers, icon: Users, color: 'bg-[#3ab7ff]' },
    { title: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart, color: 'bg-[#00eaff]' },
    { title: 'Total Revenue', value: `$${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'bg-purple-500' },
    { title: 'Today Attendance', value: `${stats.todayAttendance}/${stats.totalEmployees}`, icon: Calendar, color: 'bg-orange-500' },
  ]

  return (
    <div className="space-y-6 p-4 bg-[#0b0f17] min-h-screen text-white">

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.title}
              className="bg-[#161d2f] rounded-md shadow p-4 sm:p-6 flex items-center justify-between 
              border border-white/5 hover:shadow-[0_0_15px_#3ab7ff55] transition-all"
            >
              <div>
                <p className="text-gray-400 text-sm sm:text-base">{stat.title}</p>
                <p className="text-2xl sm:text-3xl font-bold mt-2">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 sm:p-4 rounded-md`}>
                <Icon className="text-white" size={24} />
              </div>
            </div>
          )
        })}
      </div>

      {/* Main Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">

        {/* Today's Attendance */}
        <div className="bg-[#121826] rounded-md border border-white/5 p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-semibold mb-4">Today's Attendance</h3>

          {todayPresent.length === 0 ? (
            <p className="text-gray-500">No one has marked attendance today</p>
          ) : (
            <div className="space-y-3">
              {todayPresent.map((user) => (
                <div key={user.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 bg-[#1c2541] rounded-md">
                  <div className="mb-2 sm:mb-0">
                    <p className="font-medium">{user.full_name}</p>
                    <p className="text-sm text-gray-400">{user.role}</p>
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">Present</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="bg-[#121826] rounded-md border border-white/5 p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-semibold mb-4">Recent Orders</h3>

          {recentOrders.length === 0 ? (
            <p className="text-gray-500">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 border border-white/5 rounded-md">
                  <div className="mb-2 sm:mb-0">
                    <p className="font-medium">{order.order_number}</p>
                    <p className="text-sm text-gray-400">{format(new Date(order.created_at), 'MMM d, yyyy h:mm a')}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-semibold">${parseFloat(order.total_amount).toFixed(2)}</p>
                    <span
                      className={`text-xs px-2 py-1 rounded inline-block mt-1 ${
                        order.status === 'delivered'
                          ? 'bg-green-100 text-green-800'
                          : order.status === 'processing'
                          ? 'bg-[#3ab7ff] text-[#0b0f17]'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="bg-[#121826] rounded-md border border-white/5 p-4 sm:p-6">
        <h3 className="text-lg sm:text-xl font-semibold mb-4">Revenue Trend (Last 7 Days)</h3>

        {revenueData.length > 0 ? (
          <div className="w-full h-64 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222b3b" />
                <XAxis dataKey="date" stroke="#aaa" />
                <YAxis stroke="#aaa" />
                <Tooltip contentStyle={{ backgroundColor: '#161d2f', borderColor: '#3ab7ff' }} />
                <Legend wrapperStyle={{ color: '#aaa' }} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#3ab7ff"
                  strokeWidth={2}
                  name="Revenue ($)"
                  dot={{ r: 4, stroke: '#00eaff', strokeWidth: 2, fill: '#3ab7ff' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No revenue data available</p>
        )}
      </div>
    </div>
  )
}
