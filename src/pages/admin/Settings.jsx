export default function Settings() {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-black via-gray-900 to-gray-800 p-8">

      {/* PAGE HEADER */}
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold text-white tracking-wide drop-shadow-lg">
          Settings
        </h1>
        <p className="text-gray-300 mt-1">Customize & manage your system</p>
      </header>

      {/* MAIN WRAPPER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* LEFT SIDEBAR PANEL */}
        <aside className="lg:col-span-1 bg-white/5 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/10">
          <h2 className="text-lg font-semibold text-white mb-4">Navigation</h2>
          <div className="space-y-3">
            {["General", "Appearance", "Notifications", "Billing", "Security"].map((item) => (
              <button
                key={item}
                className="w-full text-left px-4 py-3 bg-white/5 hover:bg-white/10 
                rounded-xl text-gray-300 hover:text-white transition-all duration-300
                border border-white/10 hover:border-white/20"
              >
                {item}
              </button>
            ))}
          </div>
        </aside>

        {/* RIGHT CONTENT PANEL */}
        <main className="lg:col-span-2 bg-white/10 backdrop-blur-2xl rounded-2xl p-8 shadow-xl border border-white/10">

          <h2 className="text-2xl font-bold text-white mb-6">
            System Settings
          </h2>

          {/* CONTENT BOX - Coming Soon */}
          <div className="bg-black/30 p-8 rounded-2xl border border-white/10 shadow-inner text-center">
            <p className="text-gray-300 text-lg tracking-wide">
              🚧 New advanced settings are being crafted…
            </p>
            <p className="text-gray-400 mt-2">
              Themes · Permissions · Logs · Custom UI · Integrations — all coming soon.
            </p>
          </div>
        </main>
      </div>

    </div>
  )
}


