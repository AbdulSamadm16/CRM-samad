import { useState, useEffect } from "react";
import { supabase } from "../../services/supabase";
import { Plus, Edit, Search } from "lucide-react";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    segment: "regular",
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCustomers(data || []);
    } catch (error) {
      console.error("Error fetching customers:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from("customers").insert(formData);
      if (error) throw error;
      setShowAddModal(false);
      setFormData({
        full_name: "",
        email: "",
       phone: "",
        address: "",
        segment: "regular",
      });
      fetchCustomers();
      alert("Customer added successfully!");
    } catch (error) {
      console.error("Error adding customer:", error);
      alert("Failed to add customer: " + error.message);
    }
  };

  const handleEditCustomer = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from("customers")
        .update(formData)
        .eq("id", selectedCustomer.id);

      if (error) throw error;
      setShowEditModal(false);
      setSelectedCustomer(null);
      fetchCustomers();
      alert("Customer updated successfully!");
    } catch (error) {
      console.error("Error updating customer:", error);
      alert("Failed to update customer: " + error.message);
    }
  };

  const openEditModal = (cust) => {
    setSelectedCustomer(cust);
    setFormData({
      full_name: cust.full_name,
      email: cust.email || "",
      phone: cust.phone || "",
      address: cust.address || "",
      segment: cust.segment || "regular",
    });
    setShowEditModal(true);
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (c.phone && c.phone.includes(searchTerm))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-white px-2 md:px-0 min-h-screen">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent tracking-wide">
          Customers
        </h1>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-500 text-black font-semibold px-5 py-2 rounded-lg shadow-xl hover:scale-105 transition-all flex items-center gap-2"
        >
          <Plus size={20} />
          Add Customer
        </button>
      </div>

      {/* SEARCH + TABLE */}
      <div className="bg-gray-900/60 backdrop-blur-xl border border-gray-700 rounded-xl shadow-2xl p-6">

        {/* SEARCH */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {/* DESKTOP TABLE */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700 text-gray-400 text-sm">
                <th className="py-3 px-4 text-left">Name</th>
                <th className="py-3 px-4 text-left">Email</th>
                <th className="py-3 px-4 text-left">Phone</th>
                <th className="py-3 px-4 text-left">Segment</th>
                <th className="py-3 px-4 text-left">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map((cust) => (
                <tr
                  key={cust.id}
                  className="border-b border-gray-800 hover:bg-gray-800/50 transition-all"
                >
                  <td className="py-3 px-4">{cust.full_name}</td>
                  <td className="py-3 px-4">{cust.email || "—"}</td>
                  <td className="py-3 px-4">{cust.phone || "—"}</td>
                  <td className="py-3 px-4">
                    <span className="px-3 py-1 bg-gray-800 text-blue-300 rounded-md text-xs">
                      {cust.segment || "regular"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => openEditModal(cust)}
                      className="p-2 rounded-md text-blue-400 hover:text-blue-300 hover:bg-gray-700 transition"
                    >
                      <Edit size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

        {/* MOBILE CARDS */}
        <div className="md:hidden flex flex-col gap-4 mt-4">
          {filteredCustomers.map((cust) => (
            <div
              key={cust.id}
              className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-blue-500 transition-all shadow-md"
            >
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold text-lg">{cust.full_name}</h3>
                <button
                  onClick={() => openEditModal(cust)}
                  className="p-2 text-blue-400 hover:text-blue-300"
                >
                  <Edit size={18} />
                </button>
              </div>

              <p className="text-sm text-gray-400">
                <span className="font-medium">Email:</span> {cust.email || "—"}
              </p>
              <p className="text-sm text-gray-400">
                <span className="font-medium">Phone:</span> {cust.phone || "—"}
              </p>

              <p className="text-sm text-gray-300 mt-1">
                <span className="font-medium">Segment:</span>{" "}
                <span className="px-2 py-1 bg-gray-700 text-blue-300 rounded text-xs">
                  {cust.segment}
                </span>
              </p>
            </div>
          ))}
        </div>

      </div>

      {/* MODAL */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center backdrop-blur-md z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-md shadow-2xl">

            <h2 className="text-xl font-bold mb-5 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              {showAddModal ? "Add Customer" : "Update Customer"}
            </h2>

            <form
              onSubmit={showAddModal ? handleAddCustomer : handleEditCustomer}
              className="space-y-4"
            >
              {["full_name", "email", "phone", "address"].map((field) => (
                <div key={field}>
                  <label className="block text-sm mb-1 capitalize text-gray-300">
                    {field.replace("_", " ")}
                  </label>

                  {field === "address" ? (
                    <textarea
                      rows={3}
                      value={formData[field]}
                      onChange={(e) =>
                        setFormData({ ...formData, [field]: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-gray-800 rounded-lg border border-gray-700 outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  ) : (
                    <input
                      type={
                        field === "email"
                          ? "email"
                          : field === "phone"
                          ? "tel"
                          : "text"
                      }
                      required={field === "full_name"}
                      value={formData[field]}
                      onChange={(e) =>
                        setFormData({ ...formData, [field]: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-gray-800 rounded-lg border border-gray-700 outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  )}
                </div>
              ))}

              {/* Segment */}
              <div>
                <label className="block text-sm text-gray-300 mb-1">
                  Segment
                </label>
                <select
                  value={formData.segment}
                  onChange={(e) =>
                    setFormData({ ...formData, segment: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-gray-800 rounded-lg border border-gray-700 outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="regular">Regular</option>
                  <option value="VIP">VIP</option>
                  <option value="frequent">Frequent</option>
                  <option value="at_risk">At Risk</option>
                </select>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-black font-semibold py-2 rounded-lg hover:scale-105 transition"
                >
                  {showAddModal ? "Add" : "Update"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setShowEditModal(false);
                    setSelectedCustomer(null);
                  }}
                  className="flex-1 bg-gray-800 border border-gray-700 text-gray-300 py-2 rounded-lg hover:bg-gray-700 transition"
                >
                  Cancel
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
