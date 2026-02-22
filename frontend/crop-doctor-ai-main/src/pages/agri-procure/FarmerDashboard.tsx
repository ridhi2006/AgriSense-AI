import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import agriAPI from "../../services/agri-procure-api";
import { Requirement } from "../../types/agri-procure";
import "./FarmerDashboard.css";

const FarmerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"opportunities" | "applications">(
    "opportunities"
  );
  const [selectedRequirement, setSelectedRequirement] = useState<Requirement | null>(
    null
  );
  const [applyQty, setApplyQty] = useState("");
  const [applyDate, setApplyDate] = useState("");
  const [applyPhone, setApplyPhone] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("agri_procure_token");
    const role = localStorage.getItem("agri_procure_role");
    
    if (!token) {
      navigate("/agri-procure/login");
      return;
    }
    
    if (role !== "FARMER") {
      navigate("/agri-procure/login");
      return;
    }

    loadData();
    const interval = setInterval(loadData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, [navigate]);

  const loadData = async () => {
    try {
      const [reqRes, appRes] = await Promise.all([
        agriAPI.getAvailableRequirements(),
        agriAPI.getFarmerApplications(),
      ]);

      if (reqRes.success && reqRes.requirements) {
        setRequirements(reqRes.requirements);
      }
      if (appRes.success && appRes.applications) {
        setApplications(appRes.applications);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = async () => {
    if (!selectedRequirement || !applyQty || !applyDate || !applyPhone) {
      setError("All fields are required");
      return;
    }

    setIsApplying(true);
    setError("");

    try {
      const response = await agriAPI.applyToRequirement({
        requirement_id: selectedRequirement.requirement_id,
        quantity_offered: parseFloat(applyQty),
        harvest_date: applyDate,
        phone_number: applyPhone,
      });

      if (response.success) {
        setSuccess("Application submitted successfully!");
        setSelectedRequirement(null);
        setApplyQty("");
        setApplyDate("");
        setApplyPhone("");
        await loadData();

        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(response.error || "Failed to apply");
      }
    } catch (err: any) {
      setError(err.message || "Error submitting application");
    } finally {
      setIsApplying(false);
    }
  };

  const handleLogout = () => {
    agriAPI.logout();
    navigate("/agri-procure/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto mb-8"
      >
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500 mb-2">
              👨‍🌾 Farmer Dashboard
            </h1>
            <p className="text-gray-400">Find opportunities & submit applications</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
      >
        {[
          {
            label: "Available Opportunities",
            value: requirements.length,
            icon: "📋",
            color: "from-blue-500 to-blue-600",
          },
          {
            label: "My Applications",
            value: applications.length,
            icon: "📤",
            color: "from-green-500 to-green-600",
          },
          {
            label: "Accepted",
            value: applications.filter((a) => a.status === "ACCEPTED").length,
            icon: "✅",
            color: "from-purple-500 to-purple-600",
          },
        ].map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 * (idx + 1) }}
            className={`bg-gradient-to-br ${stat.color} rounded-xl p-6 text-white shadow-lg`}
          >
            <div className="text-3xl mb-2">{stat.icon}</div>
            <p className="text-gray-200 text-sm mb-1">{stat.label}</p>
            <p className="text-3xl font-bold">{stat.value}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="max-w-7xl mx-auto"
      >
        {/* Error/Success Messages */}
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

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-6">
          {[
            { id: "opportunities", label: "📋 Available Opportunities" },
            { id: "applications", label: "📤 My Applications" },
          ].map((tab) => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-lg"
                  : "bg-slate-700 text-gray-300 hover:bg-slate-600"
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {tab.label}
            </motion.button>
          ))}
        </div>

        {/* Opportunities Tab */}
        {activeTab === "opportunities" && (
          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin">⌛</div>
                <p className="text-gray-400 mt-3">Loading opportunities...</p>
              </div>
            ) : requirements.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12 bg-slate-800 rounded-xl"
              >
                <p className="text-gray-400 text-lg">No opportunities available</p>
              </motion.div>
            ) : (
              requirements.map((req, idx) => (
                <motion.div
                  key={req.requirement_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-green-500 transition-all duration-300"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">
                        {req.commodity}
                      </h3>
                      <p className="text-gray-400 text-sm">{req.quality_spec}</p>
                    </div>
                    <span className="px-3 py-1 bg-green-900/30 border border-green-700 text-green-300 rounded-full text-xs font-semibold">
                      {req.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div>
                      <p className="text-gray-500 text-xs mb-1">QUANTITY NEEDED</p>
                      <p className="text-white font-bold text-lg">{req.quantity_required} kg</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs mb-1">REQUIRED BY</p>
                      <p className="text-white font-bold">{req.required_by_date}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs mb-1">PRICE RANGE</p>
                      <p className="text-white font-bold">
                        {req.price_range ? `₹${req.price_range.min}-${req.price_range.max}` : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs mb-1">PICKUP LOCATION</p>
                      <p className="text-white font-bold text-sm">{req.pickup_location}</p>
                    </div>
                  </div>

                  {req.special_instructions && (
                    <p className="text-gray-400 text-sm mb-4 italic">
                      📝 {req.special_instructions}
                    </p>
                  )}

                  <motion.button
                    onClick={() => setSelectedRequirement(req)}
                    className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Apply Now →
                  </motion.button>
                </motion.div>
              ))
            )}
          </div>
        )}

        {/* Applications Tab */}
        {activeTab === "applications" && (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12 bg-slate-800 rounded-xl"
              >
                <p className="text-gray-400 text-lg">No applications yet</p>
              </motion.div>
            ) : (
              applications.map((app, idx) => (
                <motion.div
                  key={app.application_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-slate-800 rounded-xl p-6 border-l-4 border-green-500"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white">
                        Application #{app.application_id.slice(0, 8)}
                      </h3>
                      <p className="text-gray-400">
                        Requirement: {app.requirement_id}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        app.status === "ACCEPTED"
                          ? "bg-green-900/30 border border-green-700 text-green-300"
                          : app.status === "PENDING"
                          ? "bg-yellow-900/30 border border-yellow-700 text-yellow-300"
                          : "bg-red-900/30 border border-red-700 text-red-300"
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-gray-500 text-xs mb-1">QUANTITY OFFERED</p>
                      <p className="text-white font-bold text-lg">
                        {app.quantity_offered} kg
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs mb-1">HARVEST DATE</p>
                      <p className="text-white font-bold">{app.harvest_date}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs mb-1">APPLIED ON</p>
                      <p className="text-white font-bold text-sm">
                        {new Date(app.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}
      </motion.div>

      {/* Application Modal */}
      {selectedRequirement && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-800 rounded-xl p-8 max-w-md w-full border border-slate-700"
          >
            <h2 className="text-2xl font-bold text-white mb-4">
              Apply for {selectedRequirement.commodity}
            </h2>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Quantity Available (kg)
                </label>
                <input
                  type="number"
                  value={applyQty}
                  onChange={(e) => setApplyQty(e.target.value)}
                  placeholder="e.g., 500"
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-green-500 focus:ring-2 focus:ring-green-500/30"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Harvest Date
                </label>
                <input
                  type="date"
                  value={applyDate}
                  onChange={(e) => setApplyDate(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-green-500 focus:ring-2 focus:ring-green-500/30"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Your Contact Number *
                </label>
                <input
                  type="tel"
                  value={applyPhone}
                  onChange={(e) => setApplyPhone(e.target.value)}
                  placeholder="10-digit phone number"
                  maxLength={10}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-green-500 focus:ring-2 focus:ring-green-500/30"
                />
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <motion.button
                onClick={() => {
                  setSelectedRequirement(null);
                  setApplyQty("");
                  setApplyDate("");
                  setApplyPhone("");
                  setError("");
                }}
                className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                whileTap={{ scale: 0.95 }}
              >
                Cancel
              </motion.button>
              <motion.button
                onClick={handleApply}
                disabled={isApplying}
                className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-50 transition-colors"
                whileTap={{ scale: 0.95 }}
              >
                {isApplying ? "Submitting..." : "Submit"}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default FarmerDashboard;