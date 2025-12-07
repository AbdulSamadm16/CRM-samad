import { useState, useEffect } from 'react'
import { supabase } from '../../services/supabase'
import { Plus, Package, Search, Layers } from 'lucide-react'
import ProductVariants from './ProductVariants'

export default function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showVariantsModal, setShowVariantsModal] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category_id: '',
    base_price: '',
  })

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*, categories(name)')
        .order('created_at', { ascending: false })
      if (error) throw error
      setProducts(data || [])
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase.from('categories').select('*').order('name')
      if (error) throw error
      setCategories(data || [])
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const openVariantsModal = (product) => {
    setSelectedProduct(product)
    setShowVariantsModal(true)
  }

  const filteredProducts = products.filter((prod) =>
    prod.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0e1e] text-white px-2 md:px-0 space-y-6">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-400">
          Products
        </h1>

        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => setShowCategoryModal(true)}
            className="bg-[#091127]/50 backdrop-blur-lg hover:brightness-125 px-4 py-2 rounded-lg flex items-center justify-center gap-2 shadow-md"
          >
            <Plus size={20} /> Add Category
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="bg-cyan-400 text-[#0a0e1e] px-4 py-2 rounded-lg hover:bg-cyan-500 flex items-center justify-center gap-2 shadow-md"
          >
            <Plus size={20} /> Add Product
          </button>
        </div>
      </div>

      {/* SEARCH */}
      <div className="bg-[#091127]/50 backdrop-blur-lg rounded-2xl p-4 sm:p-6 shadow-lg">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-700 rounded-lg bg-[#0a0e1e] text-white focus:ring-2 focus:ring-cyan-400"
          />
        </div>

        {/* PRODUCTS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="border border-gray-700 rounded-2xl p-4 hover:shadow-cyan/50 transition bg-[#091127]/50 backdrop-blur-lg"
            >
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-white">{product.name}</h3>
                <Package className="text-gray-400" size={20} />
              </div>

              <p className="text-sm text-gray-400 mt-2">{product.description || "No description"}</p>

              <div className="flex items-center justify-between mt-3">
                <span className="text-lg font-bold text-cyan-400">
                  ${parseFloat(product.base_price).toFixed(2)}
                </span>
                <span className="text-xs text-gray-500">
                  {product.categories?.name || "Uncategorized"}
                </span>
              </div>

              <button
                onClick={() => openVariantsModal(product)}
                className="w-full mt-4 bg-gray-700 text-white px-3 py-2 rounded-lg hover:brightness-125 flex items-center justify-center gap-2 text-sm"
              >
                <Layers size={16} /> Manage Variants
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* VARIANTS MODAL */}
      {showVariantsModal && selectedProduct && (
        <ProductVariants
          productId={selectedProduct.id}
          onClose={() => {
            setShowVariantsModal(false)
            setSelectedProduct(null)
            fetchProducts()
          }}
        />
      )}
    </div>
  )
}

