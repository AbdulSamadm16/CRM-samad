import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabase'
import { AlertTriangle, Package } from 'lucide-react'

export default function Inventory() {
  const [variants, setVariants] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInventory()
  }, [])

  const fetchInventory = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('product_variants')
        .select('*, products(name)')
        .order('stock_quantity', { ascending: true })
      if (error) throw error
      setVariants(data || [])
    } catch (error) {
      console.error('Error fetching inventory:', error)
    } finally {
      setLoading(false)
    }
  }

  const lowStockItems = variants.filter((v) => v.stock_quantity <= v.reorder_point)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black px-4 md:px-12 py-6 text-white space-y-6">
      <h1 className="text-3xl font-bold text-cyan-400 drop-shadow-lg">Inventory Dashboard</h1>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="flex items-center gap-3 bg-red-900/30 border border-red-600 rounded-xl p-4 shadow-neonRed animate-pulse">
          <AlertTriangle className="text-red-400" size={28} />
          <div>
            <p className="font-bold text-red-200 text-lg">Low Stock Alert</p>
            <p className="text-sm text-red-300">
              {lowStockItems.length} product(s) are below reorder point
            </p>
          </div>
        </div>
      )}

      {/* Products Grid (Mobile) */}
      <div className="grid gap-5 sm:hidden">
        {variants.map((variant) => (
          <div
            key={variant.id}
            className={`p-4 rounded-2xl border border-gray-700 backdrop-blur-md bg-gray-900/30 shadow-neonBlue hover:shadow-neonBlue transition-all`}
          >
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-cyan-400">{variant.products?.name || 'Unknown'}</span>
              <Package className="text-gray-400" size={20} />
            </div>
            <p className="text-gray-300 text-sm">SKU: {variant.sku || '-'}</p>
            <p className="text-gray-300 text-sm">Size: {variant.size || '-'}</p>
            <p className="text-gray-300 text-sm">Color: {variant.color || '-'}</p>
            <p className="text-gray-300 text-sm mt-1">Stock: {variant.stock_quantity}</p>
            <p className="text-gray-300 text-sm">Reorder Point: {variant.reorder_point}</p>
            <span
              className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-semibold ${
                variant.stock_quantity <= variant.reorder_point
                  ? 'bg-red-700 text-red-100'
                  : 'bg-cyan-500 text-black'
              }`}
            >
              {variant.stock_quantity <= variant.reorder_point ? 'Low Stock' : 'In Stock'}
            </span>
          </div>
        ))}
      </div>

      {/* Products Table (Desktop) */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="min-w-full bg-gray-900/30 backdrop-blur-md rounded-2xl shadow-neonBlue border-collapse">
          <thead>
            <tr className="border-b border-gray-700 text-gray-300">
              <th className="py-3 px-5 text-left font-semibold text-cyan-400">Product</th>
              <th className="py-3 px-5 text-left font-semibold">SKU</th>
              <th className="py-3 px-5 text-left font-semibold">Size</th>
              <th className="py-3 px-5 text-left font-semibold">Color</th>
              <th className="py-3 px-5 text-center font-semibold">Stock</th>
              <th className="py-3 px-5 text-center font-semibold">Reorder Point</th>
              <th className="py-3 px-5 text-center font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {variants.map((variant) => (
              <tr
                key={variant.id}
                className="hover:bg-gray-800/40 hover:shadow-neonBlue transition-all border-b border-gray-700"
              >
                <td className="py-3 px-5">{variant.products?.name || 'Unknown'}</td>
                <td className="py-3 px-5">{variant.sku || '-'}</td>
                <td className="py-3 px-5">{variant.size || '-'}</td>
                <td className="py-3 px-5">{variant.color || '-'}</td>
                <td className="py-3 px-5 text-center">{variant.stock_quantity}</td>
                <td className="py-3 px-5 text-center">{variant.reorder_point}</td>
                <td className="py-3 px-5 text-center">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      variant.stock_quantity <= variant.reorder_point
                        ? 'bg-red-700 text-red-100'
                        : 'bg-cyan-500 text-black'
                    }`}
                  >
                    {variant.stock_quantity <= variant.reorder_point ? 'Low Stock' : 'In Stock'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
