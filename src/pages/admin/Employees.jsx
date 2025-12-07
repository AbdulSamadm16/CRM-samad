// --- Employees Component (Corporate Dark + Subtle Neon UI) ---
import { useState, useEffect } from "react";
import { supabase } from "../../services/supabase";
import { Plus, Edit, Search, UserPlus } from "lucide-react";

const ROLES = [
  "admin",
  "cashier",
  "sales_executive",
  "event_manager",
  "fashion_designer",
  "tailor",
  "manager",
];

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    role: "cashier",
    password: "",
    salary: "",
    salary_per_day: "",
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setEmployees(data || []);
    } catch (error) {
      alert("Failed to fetch employees");
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      const { data: authData, error: authError } =
        await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
        });

      if (authError) throw authError;

      const { error: userError } = await supabase.from("users").insert({
        user_id: authData.user.id,
        full_name: formData.full_name,
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
        salary: parseFloat(formData.salary) || 0,
        salary_per_day: parseFloat(formData.salary_per_day) || 0,
      });

      if (userError) throw userError;

      setShowAddModal(false);
      fetchEmployees();
    } catch (error) {
      alert("Failed to add employee: " + error.message);
    }
  };

  const handleEditEmployee = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from("users")
        .update({
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          salary: parseFloat(formData.salary) || 0,
          salary_per_day: parseFloat(formData.salary_per_day) || 0,
        })
        .eq("id", selectedEmployee.id);

      if (error) throw error;

      setShowEditModal(false);
      fetchEmployees();
    } catch (error) {
      alert("Failed to update employee");
    }
  };

  const openEditModal = (employee) => {
    setSelectedEmployee(employee);
    setFormData({
      full_name: employee.full_name,
      email: employee.email,
      phone: employee.phone || "",
      role: employee.role,
      password: "",
      salary: employee.salary || "",
      salary_per_day: employee.salary_per_day || "",
    });
    setShowEditModal(true);
  };

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-10 w-10 border-b-2 border-blue-400 rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-3 md:px-0 bg-[#0e0f13] min-h-screen text-white">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wide">Employees</h1>
          <p className="text-gray-400 text-sm">Manage employee roles & profiles</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-md transition-all flex items-center gap-2 shadow-md"
        >
          <UserPlus size={20} />
          Add Employee
        </button>
      </div>

      {/* Main Card */}
      <div className="bg-[#16181d] border border-gray-800 rounded-lg p-5 shadow-lg">

        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0e0f13] border border-gray-700 text-white pl-10 pr-3 py-2 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-white">
            <thead>
              <tr className="border-b border-gray-800 bg-[#111215]">
                <th className="text-left py-3 px-4">Name</th>
                <th className="text-left py-3 px-4">Email</th>
                <th className="text-left py-3 px-4">Phone</th>
                <th className="text-left py-3 px-4">Role</th>
                <th className="text-left py-3 px-4">Salary</th>
                <th className="text-left py-3 px-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredEmployees.map((emp) => (
                <tr
                  key={emp.id}
                  className="border-b border-gray-800 hover:bg-[#1a1c22] transition"
                >
                  <td className="py-3 px-4">{emp.full_name}</td>
                  <td className="py-3 px-4">{emp.email}</td>
                  <td className="py-3 px-4">{emp.phone || "-"}</td>
                  <td className="py-3 px-4 capitalize">
                    <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded-md text-xs">
                      {emp.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">₹{emp.salary || 0}</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => openEditModal(emp)}
                      className="text-blue-400 hover:text-blue-300 transition"
                    >
                      <Edit size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden grid gap-4">
          {filteredEmployees.map((emp) => (
            <div key={emp.id}
              className="bg-[#1a1c22] border border-gray-800 rounded-lg p-4"
            >
              <h3 className="font-bold text-lg">{emp.full_name}</h3>
              <p className="text-gray-400 text-sm">{emp.email}</p>
              <p className="text-sm mt-1">📞 {emp.phone || "-"}</p>
              <span className="bg-blue-500/20 text-blue-400 mt-2 inline-block px-2 py-1 rounded-md text-xs">
                {emp.role}
              </span>

              <div className="mt-3 flex gap-3">
                <button
                  onClick={() => openEditModal(emp)}
                  className="flex-1 py-2 text-blue-400 border border-blue-400 rounded-md hover:bg-blue-500 hover:text-white transition"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add & Edit Modals */}
      {showAddModal &&
        renderModal("Add Employee", handleAddEmployee, () =>
          setShowAddModal(false)
        )}
      {showEditModal &&
        renderModal("Edit Employee", handleEditEmployee, () =>
          setShowEditModal(false)
        )}

    </div>
  );

  /* --- Modal UI --- */
  function renderModal(title, onSubmit, onCancel) {
    return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
        <div className="bg-[#16181d] border border-gray-800 rounded-lg p-6 w-full max-w-md shadow-xl">

          <h2 className="text-xl font-semibold mb-4">{title}</h2>

          <form onSubmit={onSubmit} className="space-y-4">
            {renderInput("Full Name", "full_name")}
            {renderInput("Email", "email", "email")}
            {renderInput("Phone", "phone")}
            {renderSelect("Role", "role")}
            {title === "Add Employee" && renderInput("Password", "password", "password")}
            {renderInput("Salary", "salary", "number")}
            {renderInput("Salary Per Day", "salary_per_day", "number")}

            <div className="flex gap-3 mt-4">
              <button className="flex-1 bg-blue-500 hover:bg-blue-600 py-2 rounded-md transition text-white">
                {title.includes("Add") ? "Add Employee" : "Update Employee"}
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="flex-1 bg-gray-700 hover:bg-gray-600 py-2 rounded-md transition"
              >
                Cancel
              </button>
            </div>
          </form>

        </div>
      </div>
    );
  }

  function renderInput(label, key, type = "text") {
    return (
      <div>
        <label className="block text-sm mb-1 text-gray-300">{label}</label>
        <input
          type={type}
          required={key !== "phone"}
          value={formData[key]}
          onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
          className="w-full bg-[#0e0f13] border border-gray-700 px-3 py-2 rounded-md text-white focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>
    );
  }

  function renderSelect(label, key) {
    return (
      <div>
        <label className="block text-sm mb-1 text-gray-300">{label}</label>
        <select
          value={formData[key]}
          onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
          className="w-full bg-[#0e0f13] border border-gray-700 px-3 py-2 rounded-md text-white focus:ring-2 focus:ring-blue-500 outline-none"
        >
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {role.replace("_", " ").toUpperCase()}
            </option>
          ))}
        </select>
      </div>
    );
  }
}

