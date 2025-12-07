import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabase'
import { Plus, MessageSquare } from 'lucide-react'
import { format } from 'date-fns'

export default function Support() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [formData, setFormData] = useState({
    customer_id: '',
    subject: '',
    description: '',
    priority: 'medium',
    status: 'open',
  })
  const [customers, setCustomers] = useState([])

  useEffect(() => {
    fetchTickets()
    fetchCustomers()
  }, [])

  const fetchTickets = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('tickets')
        .select('*, customers(full_name, email)')
        .order('created_at', { ascending: false })
      if (error) throw error
      setTickets(data || [])
    } catch (error) {
      console.error('Error fetching tickets:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCustomers = async () => {
    try {
      const { data } = await supabase.from('customers').select('*').order('full_name')
      setCustomers(data || [])
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }

  const handleAddTicket = async (e) => {
    e.preventDefault()
    try {
      const { error } = await supabase.from('tickets').insert({
        ...formData,
        customer_id: formData.customer_id || null,
      })
      if (error) throw error
      setShowAddModal(false)
      setFormData({
        customer_id: '',
        subject: '',
        description: '',
        priority: 'medium',
        status: 'open',
      })
      fetchTickets()
      alert('Ticket created successfully!')
    } catch (error) {
      console.error('Error adding ticket:', error)
      alert('Failed to create ticket: ' + error.message)
    }
  }

  const updateTicketStatus = async (ticketId, newStatus) => {
    try {
      const { error } = await supabase
        .from('tickets')
        .update({ status: newStatus })
        .eq('id', ticketId)
      if (error) throw error
      fetchTickets()
      alert('Ticket status updated!')
    } catch (error) {
      console.error('Error updating ticket:', error)
      alert('Failed to update ticket: ' + error.message)
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-800 text-red-100'
      case 'high':
        return 'bg-orange-800 text-orange-100'
      case 'medium':
        return 'bg-yellow-800 text-yellow-100'
      default:
        return 'bg-blue-800 text-blue-100'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'bg-blue-800 text-blue-100'
      case 'in_progress':
        return 'bg-yellow-800 text-yellow-100'
      case 'resolved':
        return 'bg-green-800 text-green-100'
      default:
        return 'bg-gray-800 text-gray-100'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neonBlue"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background px-2 sm:px-0 text-white">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-neonBlue">Support Tickets</h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-neonBlue text-black px-4 py-2 rounded-lg hover:brightness-125 flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Plus size={20} />
            New Ticket
          </button>
        </div>

        {/* Tickets List */}
        <div className="bg-surface rounded-lg shadow-neonBlue p-4 sm:p-6 space-y-4">
          {tickets.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No support tickets yet</p>
          ) : (
            tickets.map((ticket) => (
              <div
                key={ticket.id}
                className="border border-borderThin rounded-lg p-4 hover:shadow-neonBlue transition bg-background/30 backdrop-blur-md"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <MessageSquare className="text-neonBlue" size={20} />
                      <h3 className="font-semibold text-white">{ticket.subject}</h3>
                      <span className={`px-2 py-1 rounded text-xs ${getPriorityColor(ticket.priority)}`}>
                        {ticket.priority}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs ${getStatusColor(ticket.status)}`}>
                        {ticket.status}
                      </span>
                    </div>
                    <p className="text-gray-300 text-sm">{ticket.description}</p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                      <span>Customer: {ticket.customers?.full_name || 'Guest'}</span>
                      <span>Created: {format(new Date(ticket.created_at), 'MMM d, yyyy')}</span>
                    </div>
                  </div>

                  {/* Status Dropdown */}
                  <select
                    value={ticket.status}
                    onChange={(e) => updateTicketStatus(ticket.id, e.target.value)}
                    className={`px-3 py-2 rounded text-sm border min-w-[130px] ${getStatusColor(ticket.status)} bg-background/50`}
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-2">
            <div className="bg-background/90 backdrop-blur-md rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-neonBlue">
              <h2 className="text-lg sm:text-xl font-bold text-neonBlue mb-4">Create Support Ticket</h2>

              <form onSubmit={handleAddTicket} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Customer</label>
                  <select
                    value={formData.customer_id}
                    onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-background text-white focus:ring-2 focus:ring-neonBlue"
                  >
                    <option value="">Select customer (optional)</option>
                    {customers.map((cust) => (
                      <option key={cust.id} value={cust.id}>
                        {cust.full_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-background text-white focus:ring-2 focus:ring-neonBlue"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-background text-white focus:ring-2 focus:ring-neonBlue"
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Priority</label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-background text-white focus:ring-2 focus:ring-neonBlue"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-700 rounded-lg bg-background text-white focus:ring-2 focus:ring-neonBlue"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    className="flex-1 bg-neonBlue text-black py-2 px-4 rounded-lg hover:brightness-125"
                  >
                    Create Ticket
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 bg-gray-800 text-gray-300 py-2 px-4 rounded-lg hover:brightness-125"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
