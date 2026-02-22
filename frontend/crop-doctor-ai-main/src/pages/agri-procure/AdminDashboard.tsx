import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import agriAPI from "../../services/agri-procure-api";
import "./AdminDashboard.css";

interface CompanyKYC {
  company_id: string;
  name: string;
  email: string;
  phone: string;
  gst_number: string;
  pan_number: string;
  bank_account: string;
  ifsc_code: string;
  kyc_docs: Record<string, string>;
  kyc_status: string;
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  
  // Authentication check
  useEffect(() => {
    const token = localStorage.getItem("agri_procure_token");
    const role = localStorage.getItem("agri_procure_role");
    
    if (!token) {
      navigate("/agri-procure/login");
      return;
    }
    
    if (role !== "ADMIN") {
      navigate("/agri-procure/login");
      return;
    }
  }, [navigate]);

  const [stats, setStats] = useState<any>(null);
  const [pendingKYCs, setPendingKYCs] = useState<CompanyKYC[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [approving, setApproving] = useState<string | null>(null);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, kycRes] = await Promise.all([
        agriAPI.getAdminStats(),
        agriAPI.getPendingKyc(),
      ]);

      if (statsRes.success && statsRes.stats) {
        setStats(statsRes.stats);
      }
      if (kycRes.success && kycRes.companies) {
        setPendingKYCs(kycRes.companies);
      }
    } catch (err: any) {
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (companyId: string) => {
    setApproving(companyId);
    setError("");

    try {
      const response = await agriAPI.approveKyc(companyId);
      if (response.success) {
        setSuccess("✓ KYC approved successfully!");
        await loadData();
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(response.error || "Failed to approve KYC");
        setTimeout(() => setError(""), 4000);
      }
    } catch (err: any) {
      setError(err.message || "Error approving KYC");
      setTimeout(() => setError(""), 4000);
    } finally {
      setApproving(null);
    }
  };

  const handleReject = async (companyId: string) => {
    setApproving(companyId);
    setError("");

    try {
      const response = await agriAPI.rejectKyc(companyId);
      if (response.success) {
        setSuccess("✗ KYC rejected");
        await loadData();
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(response.error || "Failed to reject KYC");
        setTimeout(() => setError(""), 4000);
      }
    } catch (err: any) {
      setError(err.message || "Error rejecting KYC");
      setTimeout(() => setError(""), 4000);
    } finally {
      setApproving(null);
    }
  };



  const handleLogout = () => {
    agriAPI.logout();
    navigate("/agri-procure/login");
  };

  return (
    <div className="company-dashboard">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
            ⚙️ Admin Dashboard
          </h1>
          <motion.button
            onClick={handleLogout}
            className="px-6 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-lg font-semibold transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Logout
          </motion.button>
        </div>
        <p className="text-gray-400">Manage KYC approvals & platform analytics</p>
      </motion.div>

      {/* Stats Grid */}
      {stats && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          {[
            { label: "Total Companies", value: stats.total_companies || 0, icon: "🏢", color: "from-blue-500 to-blue-600" },
            { label: "Pending KYC", value: stats.pending_kyc_count || 0, icon: "⏳", color: "from-yellow-500 to-yellow-600", highlight: true },
            { label: "Total Farmers", value: stats.total_farmers || 0, icon: "👨‍🌾", color: "from-green-500 to-green-600" },
            { label: "Open Requirements", value: stats.open_requirements || 0, icon: "📋", color: "from-purple-500 to-purple-600" },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.05 * (idx + 1) }}
              className={`bg-gradient-to-br ${stat.color} rounded-lg p-6 text-white shadow-lg ${stat.highlight ? "ring-2 ring-yellow-400" : ""}`}
            >
              <div className="text-3xl mb-2">{stat.icon}</div>
              <p className="text-gray-200 text-sm mb-1">{stat.label}</p>
              <p className="text-4xl font-bold">{stat.value}</p>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Messages */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {error && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-4 p-4 bg-red-900/30 border border-red-700 rounded-lg text-red-300"
          >
            {error}
          </motion.div>
        )}
        {success && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-4 p-4 bg-green-900/30 border border-green-700 rounded-lg text-green-300"
          >
            {success}
          </motion.div>
        )}

        {/* KYC Requests Section */}
        <h2 className="text-2xl font-bold text-white mb-6">📋 Pending KYC Approvals</h2>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin text-3xl">⌛</div>
            <p className="text-gray-400 mt-3">Loading KYC requests...</p>
          </div>
        ) : pendingKYCs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl border border-slate-700"
          >
            <p className="text-gray-400 text-lg">✅ No pending KYC requests! All companies verified.</p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {pendingKYCs.map((company: CompanyKYC, idx: number) => (
              <motion.div
                key={company.company_id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl border border-slate-700 hover:border-purple-500 transition-all duration-300 overflow-hidden"
              >
                {/* Card Header */}
                <div className="bg-gradient-to-r from-slate-700 to-slate-800 px-6 py-4 flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold text-white">{company.name}</h3>
                    <p className="text-gray-400 text-sm">{company.email} • {company.phone}</p>
                  </div>
                  <span className="px-4 py-2 bg-yellow-900/40 border border-yellow-700 text-yellow-300 rounded-full text-xs font-semibold">
                    {company.kyc_status}
                  </span>
                </div>

                {/* Card Body */}
                <div className="px-6 py-4 space-y-4">
                  {/* Contact Info */}
                  <div>
                    <p className="text-gray-400 text-xs font-semibold mb-2 uppercase">Contact Information</p>
                    <div className="space-y-2">
                      <div className="flex justify-between bg-slate-700/30 rounded p-2">
                        <span className="text-gray-400">Email:</span>
                        <span className="text-gray-200 font-mono">{company.email}</span>
                      </div>
                      <div className="flex justify-between bg-slate-700/30 rounded p-2">
                        <span className="text-gray-400">Phone:</span>
                        <span className="text-gray-200 font-mono">{company.phone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Business Info */}
                  <div>
                    <p className="text-gray-400 text-xs font-semibold mb-2 uppercase">Business Information</p>
                    <div className="space-y-2">
                      <div className="flex justify-between bg-slate-700/30 rounded p-2">
                        <span className="text-gray-400">GST Number:</span>
                        <span className="text-gray-200 font-mono">{company.gst_number || "N/A"}</span>
                      </div>
                      <div className="flex justify-between bg-slate-700/30 rounded p-2">
                        <span className="text-gray-400">PAN Number:</span>
                        <span className="text-gray-200 font-mono">{company.pan_number || "N/A"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Bank Details */}
                  <div>
                    <p className="text-gray-400 text-xs font-semibold mb-2 uppercase">Bank Details</p>
                    <div className="space-y-2">
                      <div className="flex justify-between bg-slate-700/30 rounded p-2">
                        <span className="text-gray-400">Account:</span>
                        <span className="text-gray-200 font-mono text-xs">{company.bank_account || "N/A"}</span>
                      </div>
                      <div className="flex justify-between bg-slate-700/30 rounded p-2">
                        <span className="text-gray-400">IFSC Code:</span>
                        <span className="text-gray-200 font-mono">{company.ifsc_code || "N/A"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer - Action Buttons */}
                <div className="bg-slate-900/50 px-6 py-4 flex gap-3">
                  <motion.button
                    onClick={() => handleApprove(company.company_id)}
                    disabled={approving === company.company_id}
                    className="flex-1 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg font-semibold transition-all disabled:opacity-50"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {approving === company.company_id ? "⏳ Processing..." : "✓ Approve KYC"}
                  </motion.button>
                  <motion.button
                    onClick={() => handleReject(company.company_id)}
                    disabled={approving === company.company_id}
                    className="flex-1 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-lg font-semibold transition-all disabled:opacity-50"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {approving === company.company_id ? "⏳ Processing..." : "✗ Reject KYC"}
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default AdminDashboard;