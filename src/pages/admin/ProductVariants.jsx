import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabase'
import { Plus, X } from 'lucide-react'

export default function ProductVariants({ productId, onClose }) {
  const [variants, setVariants] = useState([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [formData, setFormData] = useState({
    size: '',
    color: '',
    sku: '',
    price: '',
    stock_quantity: '',
    reorder_point: '10',
  })

  useEffect(() => {
    if (productId) fetchVariants()
  }, [productId])

  const fetchVariants = async () => {
    try {
      const { data, error } = await supabase
        .from('product_variants')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false })
      if (error) throw error
      setVariants(data || [])
    } catch (error) {
      console.error('Error fetching variants:', error)
    }
  }

  const handleAddVariant = async (e) => {
    e.preventDefault()
    try {
      const { error } = await supabase.from('product_variants').insert({
        product_id: productId,
        size: formData.size || null,
        color: formData.color || null,
        sku: formData.sku || null,
        price: parseFloat(formData.price),
        stock_quantity: parseInt(formData.stock_quantity) || 0,
        reorder_point: parseInt(formData.reorder_point) || 10,
      })
      if (error) throw error
      setShowAddModal(false)
      setFormData({
        size: '',
        color: '',
        sku: '',
        price: '',
        stock_quantity: '',
        reorder_point: '10',
      })
      fetchVariants()
      alert('Variant added successfully!')
    } catch (error) {
      console.error('Error adding variant:', error)
      alert('Failed to add variant: ' + error.message)
    }
  }

  const handleDeleteVariant = async (variantId) => {
    if (!confirm('Are you sure you want to delete this variant?')) return
    try {
      const { error } = await supabase.from('product_variants').delete().eq('id', variantId)
      if (error) throw error
      fetchVariants()
      alert('Variant deleted successfully!')
    } catch (error) {
      console.error('Error deleting variant:', error)
      alert('Failed to delete variant: ' + error.message)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-2">
      <div className="bg-surface text-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Product Variants</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-neonBlue text-black px-4 py-2 rounded-lg hover:brightness-125 flex items-center gap-2"
            >
              <Plus size={20} /> Add Variant
            </button>
            <button
              onClick={onClose}
              className="bg-gray-700 text-gray-300 px-4 py-2 rounded-lg hover:brightness-110"
            >
              Close
            </button>
          </div>
        </div>

        {/* Variants Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-white">
            <thead>
              <tr className="border-b border-borderThin text-gray-400">
                <th className="text-left py-3 px-4">Size</th>
                <th className="text-left py-3 px-4">Color</th>
                <th className="text-left py-3 px-4">SKU</th>
                <th className="text-left py-3 px-4">Price</th>
                <th className="text-center py-3 px-4">Stock</th>
                <th className="text-center py-3 px-4">Reorder Point</th>
                <th className="text-center py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {variants.map((variant) => (
                <tr key={variant.id} className="border-b border-borderThin hover:bg-gray-800">
                  <td className="py-3 px-4">{variant.size || '-'}</td>
                  <td className="py-3 px-4">{variant.color || '-'}</td>
                  <td className="py-3 px-4">{variant.sku || '-'}</td>
                  <td className="py-3 px-4 text-neonBlue">${parseFloat(variant.price).toFixed(2)}</td>
                  <td className="py-3 px-4 text-center">{variant.stock_quantity}</td>
                  <td className="py-3 px-4 text-center">{variant.reorder_point}</td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleDeleteVariant(variant.id)}
                      className="p-2 text-red-500 hover:bg-red-800 rounded"
                    >
                      <X size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add Variant Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-2">
            <div className="bg-surface rounded-lg p-6 w-full max-w-md text-white">
              <h3 className="text-lg font-bold mb-4">Add Variant</h3>
              <form onSubmit={handleAddVariant} className="space-y-4">
                {['size', 'color', 'sku', 'price', 'stock_quantity', 'reorder_point'].map((field) => (
                  <div key={field}>
                    <label className="block text-sm font-medium mb-1 capitalize">{field.replace('_', ' ')}</label>
                    <input
                      type={field.includes('price') || field.includes('quantity') || field.includes('reorder') ? 'number' : 'text'}
                      step={field === 'price' ? '0.01' : undefined}
                      required={field === 'price' || field === 'stock_quantity'}
                      value={formData[field]}
                      onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                      className="w-full px-3 py-2 border border-borderThin rounded-lg focus:ring-2 focus:ring-neonBlue bg-background text-white"
                      placeholder={field.includes('size') ? 'e.g., S, M, L' : field.includes('color') ? 'e.g., Red' : ''}
                    />
                  </div>
                ))}
                <div className="flex gap-3">
                  <button type="submit" className="flex-1 bg-neonBlue text-black py-2 rounded-lg hover:brightness-125">
                    Add Variant
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 bg-gray-700 py-2 rounded-lg hover:brightness-110"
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
