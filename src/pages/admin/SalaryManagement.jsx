import { useState, useEffect } from "react";
import { supabase } from "../../services/supabase";
import { DollarSign, Calendar, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

export default function SalaryManagement() {
  const [employees, setEmployees] = useState([]);
  const [salaryRecords, setSalaryRecords] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);

  useEffect(() => {
    fetchEmployees();
    fetchSalaryRecords();
  }, [selectedMonth]);

  const fetchEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .neq("role", "admin")
        .order("full_name");
      if (error) throw error;
      setEmployees(data || []);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const fetchSalaryRecords = async () => {
    setLoading(true);
    try {
      const [year, month] = selectedMonth.split("-").map(Number);
      const { data, error } = await supabase
        .from("salary_records")
        .select("*, users(full_name, role, salary_per_day)")
        .eq("month", month)
        .eq("year", year);

      if (error) throw error;
      setSalaryRecords(data || []);
    } catch (error) {
      console.error("Error fetching salary records:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSalary = async () => {
    setCalculating(true);
    try {
      const [year, month] = selectedMonth.split("-").map(Number);
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);

      for (const emp of employees) {
        const { data: attendance, error: attError } = await supabase
          .from("attendance")
          .select("*")
          .eq("user_id", emp.id)
          .gte("date", format(startDate, "yyyy-MM-dd"))
          .lte("date", format(endDate, "yyyy-MM-dd"));

        if (attError) throw attError;

        const presentDays =
          attendance?.filter((a) => a.status === "present").length || 0;
        const absentDays =
          attendance?.filter((a) => a.status === "absent").length || 0;
        const calculatedAmount = (emp.salary_per_day || 0) * presentDays;

        const { data: existing } = await supabase
          .from("salary_records")
          .select("id")
          .eq("user_id", emp.id)
          .eq("month", month)
          .eq("year", year)
          .single();

        if (existing) {
          await supabase
            .from("salary_records")
            .update({
              present_days: presentDays,
              absent_days: absentDays,
              calculated_amount: calculatedAmount,
            })
            .eq("id", existing.id);
        } else {
          await supabase.from("salary_records").insert({
            user_id: emp.id,
            month,
            year,
            present_days: presentDays,
            absent_days: absentDays,
            calculated_amount: calculatedAmount,
            status: "pending",
          });
        }
      }

      await fetchSalaryRecords();
      alert("Salary calculated successfully!");
    } catch (error) {
      console.error("Error calculating salary:", error);
      alert("Failed to calculate salary: " + error.message);
    } finally {
      setCalculating(false);
    }
  };

  const markAsPaid = async (recordId) => {
    try {
      const { error } = await supabase
        .from("salary_records")
        .update({ status: "paid", paid_at: new Date().toISOString() })
        .eq("id", recordId);

      if (error) throw error;
      await fetchSalaryRecords();
      alert("Salary marked as paid!");
    } catch (error) {
      console.error("Error updating:", error);
      alert("Failed to update: " + error.message);
    }
  };

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-blue-400 to-purple-400 text-transparent bg-clip-text">
          Salary Management
        </h1>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-gray-900 border border-gray-700 px-4 py-2 rounded-lg shadow-inner">
            <Calendar size={20} className="text-blue-400" />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent outline-none text-white w-full"
            />
          </div>

          <button
            onClick={calculateSalary}
            disabled={calculating}
            className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-5 py-2 rounded-lg shadow-lg hover:scale-105 transition-all flex items-center gap-2 justify-center disabled:opacity-40"
          >
            <DollarSign size={20} />{" "}
            {calculating ? "Calculating..." : "Calculate"}
          </button>
        </div>
      </div>

      {/* TABLE CARD */}
      <div className="bg-gray-900/60 backdrop-blur-xl border border-gray-700 rounded-xl shadow-2xl p-6 overflow-x-auto">

        {loading ? (
          <div className="flex items-center justify-center h-52">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-500"></div>
          </div>
        ) : salaryRecords.length === 0 ? (
          <p className="text-gray-400 text-center py-10">
            No records for{" "}
            <span className="text-blue-400 font-semibold">
              {format(new Date(selectedMonth + "-01"), "MMMM yyyy")}
            </span>
            . Click Calculate.
          </p>
        ) : (
          <table className="w-full text-sm text-gray-200">
            <thead>
              <tr className="border-b border-gray-700 text-gray-400">
                <th className="text-left py-3 px-4">Employee</th>
                <th className="text-left py-3 px-4">Role</th>
                <th className="text-center py-3 px-4">Present</th>
                <th className="text-center py-3 px-4">Absent</th>
                <th className="text-center py-3 px-4">Salary/Day</th>
                <th className="text-center py-3 px-4">Amount</th>
                <th className="text-center py-3 px-4">Status</th>
                <th className="text-center py-3 px-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {salaryRecords.map((record) => (
                <tr
                  key={record.id}
                  className="border-b border-gray-800 hover:bg-gray-800/40 transition-all"
                >
                  <td className="py-3 px-4">{record.users?.full_name}</td>
                  <td className="py-3 px-4">{record.users?.role}</td>
                  <td className="py-3 px-4 text-center">{record.present_days}</td>
                  <td className="py-3 px-4 text-center">{record.absent_days}</td>
                  <td className="py-3 px-4 text-center">
                    ₹{record.users?.salary_per_day}
                  </td>
                  <td className="py-3 px-4 text-center text-blue-400 font-semibold">
                    ₹{record.calculated_amount}
                  </td>

                  <td className="py-3 px-4 text-center">
                    {record.status === "paid" ? (
                      <span className="bg-green-900/60 text-green-300 px-3 py-1 rounded-lg text-xs flex items-center justify-center gap-1">
                        <CheckCircle2 size={14} /> Paid
                      </span>
                    ) : (
                      <span className="bg-yellow-900/60 text-yellow-300 px-3 py-1 rounded-lg text-xs">
                        Pending
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-center">
                    {record.status === "pending" ? (
                      <button
                        onClick={() => markAsPaid(record.id)}
                        className="px-3 py-1 bg-green-600 text-black rounded-md hover:scale-105 transition"
                      >
                        Mark Paid
                      </button>
                    ) : (
                      <span className="text-[11px] text-gray-400 block">
                        {format(new Date(record.paid_at), "MMM d, yyyy")}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

