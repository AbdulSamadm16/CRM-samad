import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabase'
import { BarChart3, TrendingUp, DollarSign } from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { format, subDays } from 'date-fns'

export default function Analytics() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    averageOrderValue: 0,
  })
  const [revenueData, setRevenueData] = useState([])
  const [statusData, setStatusData] = useState([])
  const [loading, setLoading] = useState(true)

  const COLORS = ['#00E0FF', '#00C49F', '#4E8CFF', '#FFBB28', '#FF8042']

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      const { data: orders, error } = await supabase
        .from('orders')
        .select('total_amount, status, created_at')

      if (error) throw error

      const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0)
      const totalOrders = orders.length
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

      setStats({
        totalRevenue,
        totalOrders,
        averageOrderValue,
      })

      // Last 7 days revenue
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

      // Status distribution
      const statusCounts = {}
      orders.forEach((order) => {
        statusCounts[order.status] = (statusCounts[order.status] || 0) + 1
      })

      const statusChartData = Object.entries(statusCounts).map(([status, count]) => ({
        name: status.charAt(0).toUpperCase() + status.slice(1),
        value: count,
      }))

      setStatusData(statusChartData)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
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

      <h1 className="text-3xl font-bold text-cyan-400 drop-shadow-[0_0_8px_#00ffff]">
        Analytics
      </h1>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Revenue */}
        <div className="bg-[#11131A] rounded-xl p-6 border border-gray-800 shadow-[0_0_12px_#00ffff33]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-cyan-400 mt-2">
                ${stats.totalRevenue.toLocaleString()}
              </p>
            </div>
            <DollarSign className="text-cyan-400 drop-shadow-[0_0_6px_#00ffff]" size={32} />
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-[#11131A] rounded-xl p-6 border border-gray-800 shadow-[0_0_12px_#00ffff33]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Orders</p>
              <p className="text-2xl font-bold text-cyan-400 mt-2">
                {stats.totalOrders}
              </p>
            </div>
            <BarChart3 className="text-cyan-400 drop-shadow-[0_0_6px_#00ffff]" size={32} />
          </div>
        </div>

        {/* AOV */}
        <div classname="bg-[#11131A] rounded-xl p-6 border border-gray-800 shadow-[0_0_12px_#00ffff33]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Average Order Value</p>
              <p className="text-2xl font-bold text-cyan-400 mt-2">
                ${stats.averageOrderValue.toFixed(2)}
              </p>
            </div>
            <TrendingUp className="text-cyan-400 drop-shadow-[0_0_6px_#00ffff]" size={32} />
          </div>
        </div>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Revenue Trend */}
        <div className="bg-[#11131A] rounded-xl p-6 border border-gray-800 shadow-[0_0_12px_#00ffff33]">
          <h3 className="text-lg font-semibold text-cyan-300 mb-4 drop-shadow-[0_0_6px_#00ffff55]">
            Revenue Trend (Last 7 Days)
          </h3>

          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid stroke="#333" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="#aaa" />
                <YAxis stroke="#aaa" />
                <Tooltip contentStyle={{ background: '#1a1d24', border: '1px solid #333' }} />
                <Legend />
                <Bar dataKey="revenue" fill="#00E0FF" name="Revenue ($)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-8">No data available</p>
          )}
        </div>

        {/* Order Status Pie */}
        <div className="bg-[#11131A] rounded-xl p-6 border border-gray-800 shadow-[0_0_12px_#00ffff33]">
          <h3 className="text-lg font-semibold text-cyan-300 mb-4 drop-shadow-[0_0_6px_#00ffff55]">
            Order Status Distribution
          </h3>

          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1a1d24', border: '1px solid #333' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-8">No data available</p>
          )}
        </div>

      </div>
    </div>
  )
}
