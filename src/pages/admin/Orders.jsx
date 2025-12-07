import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabase'
import { Plus, Eye, Search } from 'lucide-react'
import { format } from 'date-fns'
import CreateOrder from './CreateOrder'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showCreateModal, setShowCreateModal] = useState(false)

  useEffect(() => { fetchOrders() }, [statusFilter])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      let query = supabase.from('orders').select('*, customers(full_name, email)').order('created_at', { ascending: false })
      if (statusFilter !== 'all') query = query.eq('status', statusFilter)
      const { data, error } = await query
      if (error) throw error
      setOrders(data || [])
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally { setLoading(false) }
  }

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', orderId)
      if (error) throw error
      fetchOrders()
      alert('Order status updated!')
    } catch (error) {
      alert('Failed to update order: ' + error.message)
    }
  }

  const filteredOrders = orders.filter(
    (order) => order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
               order.customers?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusClass = (status) => {
    switch(status){
      case 'delivered': return 'bg-green-700 text-green-100 border-green-600'
      case 'processing': return 'bg-blue-700 text-blue-100 border-blue-600'
      case 'shipped': return 'bg-purple-700 text-purple-100 border-purple-600'
      case 'cancelled': return 'bg-red-700 text-red-100 border-red-600'
      default: return 'bg-yellow-700 text-yellow-100 border-yellow-600'
    }
  }

  if(loading){
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0e1e] px-4 md:px-8 py-6 text-white space-y-6">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-400 drop-shadow-lg">
          Orders
        </h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-cyan-400 text-[#0a0e1e] px-4 py-2 rounded-lg flex items-center gap-2 hover:shadow-cyan/50 transition-all"
        >
          <Plus size={20} /> New Order
        </button>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-4 bg-[#091127]/60 backdrop-blur-lg rounded-lg p-4 sm:p-6 shadow-lg">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-700 bg-[#0a0e1e]/80 text-white placeholder-gray-500 focus:ring-2 focus:ring-cyan-400 outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 rounded-lg border border-gray-700 bg-[#0a0e1e]/80 text-white focus:ring-2 focus:ring-cyan-400"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Mobile Cards */}
      <div className="grid gap-4 sm:hidden">
        {filteredOrders.map((order) => (
          <div key={order.id} className="p-4 bg-[#091127]/50 rounded-2xl shadow-md hover:shadow-cyan/50 transition">
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold">{order.order_number}</span>
              <Eye className="text-cyan-400" size={18} />
            </div>
            <p className="text-gray-300">{order.customers?.full_name || 'Guest'}</p>
            <p className="text-gray-300">${parseFloat(order.total_amount).toFixed(2)}</p>
            <p className="text-xs text-gray-500">{format(new Date(order.created_at), 'MMM d, yyyy')}</p>
            <select
              value={order.status}
              onChange={(e) => updateOrderStatus(order.id, e.target.value)}
              className={`mt-2 px-2 py-1 rounded w-full border text-sm ${getStatusClass(order.status)}`}
            >
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block bg-[#091127]/50 rounded-3xl p-6 shadow-lg overflow-x-auto">
        <table className="min-w-full text-white">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="text-left py-3 px-4 font-semibold">Order #</th>
              <th className="text-left py-3 px-4 font-semibold">Customer</th>
              <th className="text-left py-3 px-4 font-semibold">Amount</th>
              <th className="text-left py-3 px-4 font-semibold">Status</th>
              <th className="text-left py-3 px-4 font-semibold">Date</th>
              <th className="text-left py-3 px-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(order => (
              <tr key={order.id} className="border-b border-gray-700 hover:bg-[#0c1233]/50 transition">
                <td className="py-3 px-4 font-medium">{order.order_number}</td>
                <td className="py-3 px-4">{order.customers?.full_name || 'Guest'}</td>
                <td className="py-3 px-4">${parseFloat(order.total_amount).toFixed(2)}</td>
                <td className="py-3 px-4">
                  <select
                    value={order.status}
                    onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                    className={`px-2 py-1 rounded text-sm border ${getStatusClass(order.status)}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="py-3 px-4 text-gray-400">{format(new Date(order.created_at), 'MMM d, yyyy')}</td>
                <td className="py-3 px-4">
                  <button className="p-2 text-cyan-400 hover:shadow-cyan/50 rounded transition">
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreateModal && (
        <CreateOrder
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => { fetchOrders(); setShowCreateModal(false) }}
        />
      )}
    </div>
  )
}
