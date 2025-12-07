import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Package,
  ShoppingCart,
  BarChart3,
  Megaphone,
  Headphones,
  Settings,
  Menu,
  X,
  LogOut,
  User,
  Calendar,
  DollarSign,
} from 'lucide-react'

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Users, label: 'Employees', path: '/employees' },
  { icon: Calendar, label: 'Attendance Reports', path: '/attendance-reports' },
  { icon: DollarSign, label: 'Salary Management', path: '/salary' },
  { icon: User, label: 'Customers', path: '/customers' },
  { icon: Package, label: 'Products', path: '/products' },
  { icon: ShoppingCart, label: 'Orders', path: '/orders' },
  { icon: ShoppingBag, label: 'Inventory', path: '/inventory' },
  { icon: BarChart3, label: 'Analytics', path: '/analytics' },
  { icon: Megaphone, label: 'Marketing', path: '/marketing' },
  { icon: Headphones, label: 'Support', path: '/support' },
  { icon: Settings, label: 'Settings', path: '/settings' },
]

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const location = useLocation()
  const { userProfile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-[#0B0F17] text-gray-200">

      {/* SIDEBAR */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-[#11131A]/90 backdrop-blur-xl border-r border-white/5 transition-all duration-300 flex flex-col shadow-[0_0_20px_#0005]`}
      >
        {/* LOGO AREA */}
        <div className="p-4 flex items-center justify-between border-b border-white/5">
          {sidebarOpen && (
            <h1 className="text-xl font-bold text-cyan-400 tracking-wide drop-shadow-[0_0_8px_#00ffffaa]">
             CRM
            </h1>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-md hover:bg-white/5 transition"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* MENU LIST */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-all border border-transparent

                ${
                  isActive
                    ? 'bg-cyan-600/20 border-cyan-500/30 text-cyan-300 shadow-[0_0_12px_#00ffff44]'
                    : 'text-gray-400 hover:bg-white/5 hover:text-cyan-300'
                }
                `}
              >
                <Icon size={20} className="drop-shadow-[0_0_6px_#00ffff55]" />
                {sidebarOpen && <span>{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* USER PANEL */}
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-cyan-600 rounded-full flex items-center justify-center text-white font-semibold shadow-[0_0_12px_#00ffff77]">
              {userProfile?.full_name?.charAt(0) || 'U'}
            </div>

            {sidebarOpen && (
              <div>
                <p className="text-sm text-gray-100 font-medium">
                  {userProfile?.full_name || 'User'}
                </p>
                <p className="text-xs text-gray-400">
                  {userProfile?.role || 'User'}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-2 text-red-400 hover:bg-red-900/30 rounded-md transition-all hover:text-red-300"
          >
            <LogOut size={20} />
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* TOP BAR */}
        <header className="bg-[#11131A]/90 backdrop-blur-xl border-b border-white/5 px-6 py-4 shadow-[0_0_15px_#0005]">
          <h2 className="text-2xl font-semibold text-cyan-300 tracking-wide drop-shadow-[0_0_6px_#00ffff55]">
            {menuItems.find((item) => item.path === location.pathname)?.label ||
              'Dashboard'}
          </h2>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-y-auto p-6 bg-[#0B0F17]">
          {children}
        </main>
      </div>
    </div>
  )
}
