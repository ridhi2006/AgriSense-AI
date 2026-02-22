import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import agriAPI from "../../services/agri-procure-api";
import { Requirement } from "../../types/agri-procure";
import "./CompanyDashboard.css";

const CompanyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"requirements" | "new" | "kyc">(
    "requirements"
  );
  const [selectedRequirement, setSelectedRequirement] = useState<Requirement | null>(
    null
  );
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    commodity: "",
    quantity_required: "",
    quality_spec: "",
    required_by_date: "",
    pickup_location: "",
    price_min: "",
    price_max: "",
    special_instructions: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [applications, setApplications] = useState<any[]>([]);
  const [kycStatus, setKycStatus] = useState("NOT_SUBMITTED");
  const [isKycSubmitting, setIsKycSubmitting] = useState(false);
  const [kycForm, setKycForm] = useState({
    gst_number: "",
    pan_number: "",
    bank_account: "",
    ifsc_code: "",
    gst_doc_url: "",
    pan_doc_url: "",
    bank_doc_url: "",
  });
  const [paymentConfig, setPaymentConfig] = useState<{ key_id: string; commission_rate: number } | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<Record<string, string>>({});
  const [isPaying, setIsPaying] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("agri_procure_token");
    const role = localStorage.getItem("agri_procure_role");
    const savedKycStatus = localStorage.getItem("agri_procure_kyc_status");
    
    if (!token) {
      navigate("/agri-procure/login");
      return;
    }
    
    if (role !== "COMPANY") {
      navigate("/agri-procure/login");
      return;
    }

    // Set KYC status from localStorage
    if (savedKycStatus) {
      setKycStatus(savedKycStatus);
      if (savedKycStatus !== "APPROVED") {
        setError(`⚠️ Your KYC status is ${savedKycStatus}. You cannot post requirements until approved by admin.`);
      }
    }

    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [navigate]);

  const loadData = async () => {
    try {
      const [reqRes, kycRes, payRes] = await Promise.all([
        agriAPI.getCompanyRequirements(),
        agriAPI.getCompanyKycStatus(),
        agriAPI.getPaymentConfig(),
      ]);

      if (reqRes.success && reqRes.requirements) {
        setRequirements(reqRes.requirements);
      }
      if (kycRes.success && kycRes.kyc_status) {
        setKycStatus(kycRes.kyc_status);
        localStorage.setItem("agri_procure_kyc_status", kycRes.kyc_status);
        
        // If KYC was approved, clear the warning
        if (kycRes.kyc_status === "APPROVED") {
          setError("");
        }
      }
      if (payRes.success && payRes.key_id) {
        setPaymentConfig({
          key_id: payRes.key_id,
          commission_rate: payRes.commission_rate || 0.05,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleKycChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setKycForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!kycForm.gst_number || !kycForm.pan_number || !kycForm.bank_account || !kycForm.ifsc_code) {
      setError("Please fill all KYC fields");
      return;
    }

    setIsKycSubmitting(true);
    try {
      const response = await agriAPI.submitCompanyKyc({
        gst_number: kycForm.gst_number,
        pan_number: kycForm.pan_number,
        bank_account: kycForm.bank_account,
        ifsc_code: kycForm.ifsc_code,
        kyc_docs: {
          gst_doc_url: kycForm.gst_doc_url,
          pan_doc_url: kycForm.pan_doc_url,
          bank_doc_url: kycForm.bank_doc_url,
        },
      });

      if (response.success) {
        setSuccess("KYC submitted. Awaiting admin approval.");
        setKycStatus("PENDING");
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(response.error || "Failed to submit KYC");
      }
    } catch (err: any) {
      setError(err.message || "Error submitting KYC");
    } finally {
      setIsKycSubmitting(false);
    }
  };

  const handlePostRequirement = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validation
    if (
      !formData.commodity ||
      !formData.quantity_required ||
      !formData.required_by_date
    ) {
      setError("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare price_range only if both values are provided
      const priceMin = parseFloat(formData.price_min);
      const priceMax = parseFloat(formData.price_max);
      const priceRange = (formData.price_min && formData.price_max && priceMin > 0 && priceMax > 0) 
        ? { min: priceMin, max: priceMax }
        : null;

      const response = await agriAPI.postRequirement({
        commodity: formData.commodity,
        quantity_required: parseFloat(formData.quantity_required),
        quality_spec: formData.quality_spec,
        required_by_date: formData.required_by_date,
        pickup_location: formData.pickup_location,
        price_range: priceRange,
        special_instructions: formData.special_instructions,
      });

      if (response.success) {
        setSuccess("Requirement posted successfully!");
        setFormData({
          commodity: "",
          quantity_required: "",
          quality_spec: "",
          required_by_date: "",
          pickup_location: "",
          price_min: "",
          price_max: "",
          special_instructions: "",
        });
        setActiveTab("requirements");
        await loadData();
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(response.error || "Failed to post requirement");
      }
    } catch (err: any) {
      setError(err.message || "Error posting requirement");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewApplications = async (requirement: Requirement) => {
    setSelectedRequirement(requirement);
    try {
      const response = await agriAPI.getRequirementApplications(
        requirement.requirement_id
      );
      if (response.success && response.applications) {
        setApplications(response.applications);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAcceptApplication = async (applicationId: string) => {
    try {
      const response = await agriAPI.acceptApplication(applicationId);
      if (response.success) {
        setSuccess("Application accepted successfully!");
        // Refresh applications
        if (selectedRequirement) {
          await handleViewApplications(selectedRequirement);
        }
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(response.error || "Failed to accept application");
      }
    } catch (err: any) {
      setError(err.message || "Error accepting application");
    }
  };

  const handleRejectApplication = async (applicationId: string) => {
    try {
      const response = await agriAPI.rejectApplication(applicationId);
      if (response.success) {
        setSuccess("Application rejected");
        // Refresh applications
        if (selectedRequirement) {
          await handleViewApplications(selectedRequirement);
        }
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(response.error || "Failed to reject application");
      }
    } catch (err: any) {
      setError(err.message || "Error rejecting application");
    }
  };

  const handlePay = async (application: any) => {
    const amountStr = paymentAmount[application.application_id] || "";
    const amount = parseFloat(amountStr);
    if (!amount || amount <= 0) {
      setError("Enter a valid payment amount");
      return;
    }
    if (!paymentConfig?.key_id) {
      setError("Razorpay is not configured. Please try later.");
      return;
    }

    setIsPaying(true);
    setError("");

    try {
      const orderRes = await agriAPI.createPaymentOrder({
        requirement_id: application.requirement_id,
        amount,
      });

      if (!orderRes.success || !orderRes.order) {
        setError(orderRes.error || "Failed to create payment order");
        setIsPaying(false);
        return;
      }

      const order = orderRes.order;
      const options = {
        key: paymentConfig.key_id,
        amount: order.amount,
        currency: order.currency,
        name: "AgriB2B Platform",
        description: "Company payment to farmer",
        order_id: order.id,
        handler: async (response: any) => {
          const verifyRes = await agriAPI.verifyPayment({
            order_id: response.razorpay_order_id,
            payment_id: response.razorpay_payment_id,
            signature: response.razorpay_signature,
            amount,
          });

          if (verifyRes.success) {
            setSuccess("Payment successful and verified!");
            setTimeout(() => setSuccess(""), 3000);
          } else {
            setError(verifyRes.error || "Payment verification failed");
          }
        },
        theme: { color: "#2E7D32" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setError(err.message || "Payment error");
    } finally {
      setIsPaying(false);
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
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-500 mb-2">
              🏢 Company Dashboard
            </h1>
            <p className="text-gray-400">Post requirements & manage applications</p>
            <div className="mt-3 inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full border border-slate-600 text-slate-200">
              <span className="font-semibold">KYC:</span>
              <span className={
                kycStatus === "APPROVED"
                  ? "text-green-300"
                  : kycStatus === "PENDING"
                  ? "text-yellow-300"
                  : kycStatus === "REJECTED"
                  ? "text-red-300"
                  : "text-slate-300"
              }>
                {kycStatus}
              </span>
            </div>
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
            label: "Active Requirements",
            value: requirements.filter((r) => r.status === "OPEN").length,
            icon: "📋",
            color: "from-blue-500 to-blue-600",
          },
          {
            label: "Total Applications",
            value: applications.length,
            icon: "📥",
            color: "from-cyan-500 to-cyan-600",
          },
          {
            label: "Total Requirements",
            value: requirements.length,
            icon: "📊",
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

      {/* KYC Status Banner - Show warning if not approved */}
      {kycStatus !== "APPROVED" && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto mb-6 p-4 rounded-lg border-l-4"
          style={{
            borderColor:
              kycStatus === "PENDING"
                ? "#fbbf24"
                : kycStatus === "REJECTED"
                ? "#f87171"
                : "#cbd5e1",
            backgroundColor:
              kycStatus === "PENDING"
                ? "rgba(251, 191, 36, 0.1)"
                : kycStatus === "REJECTED"
                ? "rgba(248, 113, 113, 0.1)"
                : "rgba(203, 213, 225, 0.1)",
          }}
        >
          <div className="flex items-start gap-3">
            <span className="text-2xl mt-0.5">
              {kycStatus === "PENDING"
                ? "⏳"
                : kycStatus === "REJECTED"
                ? "❌"
                : "⚠️"}
            </span>
            <div>
              <h3
                className="font-semibold mb-1"
                style={{
                  color:
                    kycStatus === "PENDING"
                      ? "#fcd34d"
                      : kycStatus === "REJECTED"
                      ? "#fca5a5"
                      : "#cbd5e1",
                }}
              >
                {kycStatus === "PENDING"
                  ? "KYC Verification Pending"
                  : kycStatus === "REJECTED"
                  ? "KYC Verification Rejected"
                  : "KYC Verification Required"}
              </h3>
              <p
                style={{
                  color:
                    kycStatus === "PENDING"
                      ? "#fde047"
                      : kycStatus === "REJECTED"
                      ? "#fecaca"
                      : "#e2e8f0",
                }}
              >
                {kycStatus === "PENDING"
                  ? "Your KYC documents are being reviewed by admin. You'll be notified once verified."
                  : kycStatus === "REJECTED"
                  ? "Your KYC was rejected. Please go to KYC Verification tab to resubmit."
                  : "Complete KYC verification to post requirements."}
              </p>
            </div>
          </div>
        </motion.div>
      )}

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
            { id: "requirements", label: "📋 My Requirements" },
            { id: "new", label: "➕ Post New" },
            { id: "kyc", label: "🧾 KYC Verification" },
          ].map((tab) => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              disabled={tab.id === "new" && kycStatus !== "APPROVED"}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg"
                  : "bg-slate-700 text-gray-300 hover:bg-slate-600"
              } ${tab.id === "new" && kycStatus !== "APPROVED" ? "opacity-50 cursor-not-allowed" : ""}`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {tab.label}
            </motion.button>
          ))}
        </div>

        {/* Requirements Tab */}
        {activeTab === "requirements" && (
          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin">⌛</div>
                <p className="text-gray-400 mt-3">Loading requirements...</p>
              </div>
            ) : requirements.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12 bg-slate-800 rounded-xl"
              >
                <p className="text-gray-400 text-lg">No requirements posted yet</p>
              </motion.div>
            ) : (
              requirements.map((req, idx) => (
                <motion.div
                  key={req.requirement_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-blue-500 transition-all duration-300"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">
                        {req.commodity}
                      </h3>
                      <p className="text-gray-400 text-sm">Req ID: {req.requirement_id.slice(0, 8)}</p>
                    </div>
                    <span className="px-3 py-1 bg-blue-900/30 border border-blue-700 text-blue-300 rounded-full text-xs font-semibold">
                      {req.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div>
                      <p className="text-gray-500 text-xs mb-1">QUANTITY</p>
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
                      <p className="text-gray-500 text-xs mb-1">QUALITY SPEC</p>
                      <p className="text-white font-bold text-sm">{req.quality_spec}</p>
                    </div>
                  </div>

                  <motion.button
                    onClick={() => handleViewApplications(req)}
                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    View Applications →
                  </motion.button>
                </motion.div>
              ))
            )}
          </div>
        )}

        {/* KYC Tab */}
        {activeTab === "kyc" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-slate-800 rounded-xl p-8 border border-slate-700 max-w-2xl"
          >
            <h2 className="text-2xl font-bold text-white mb-2">KYC Verification</h2>
            <p className="text-gray-400 mb-6">
              Submit company KYC to enable posting requirements and receiving payments.
            </p>

            <div className="mb-6 text-sm text-gray-300">
              Current status: <span className="font-semibold">{kycStatus}</span>
            </div>

            <form onSubmit={handleSubmitKyc} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">GST Number *</label>
                  <input
                    type="text"
                    name="gst_number"
                    value={kycForm.gst_number}
                    onChange={handleKycChange}
                    placeholder="15-char GST"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">PAN Number *</label>
                  <input
                    type="text"
                    name="pan_number"
                    value={kycForm.pan_number}
                    onChange={handleKycChange}
                    placeholder="10-char PAN"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Bank Account *</label>
                  <input
                    type="text"
                    name="bank_account"
                    value={kycForm.bank_account}
                    onChange={handleKycChange}
                    placeholder="Account number"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">IFSC Code *</label>
                  <input
                    type="text"
                    name="ifsc_code"
                    value={kycForm.ifsc_code}
                    onChange={handleKycChange}
                    placeholder="11-char IFSC"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">GST Doc URL</label>
                  <input
                    type="text"
                    name="gst_doc_url"
                    value={kycForm.gst_doc_url}
                    onChange={handleKycChange}
                    placeholder="https://..."
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">PAN Doc URL</label>
                  <input
                    type="text"
                    name="pan_doc_url"
                    value={kycForm.pan_doc_url}
                    onChange={handleKycChange}
                    placeholder="https://..."
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Bank Proof URL</label>
                  <input
                    type="text"
                    name="bank_doc_url"
                    value={kycForm.bank_doc_url}
                    onChange={handleKycChange}
                    placeholder="https://..."
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                  />
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={isKycSubmitting}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-60"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isKycSubmitting ? "Submitting..." : "Submit KYC"}
              </motion.button>
            </form>
          </motion.div>
        )}

        {/* Post New Requirement Tab */}
        {activeTab === "new" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-slate-800 rounded-xl p-8 border border-slate-700 max-w-2xl"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Post New Requirement</h2>

            {kycStatus !== "APPROVED" ? (
              <div className="bg-yellow-900/30 border border-yellow-700 rounded-lg p-6 text-center">
                <p className="text-yellow-300 text-lg font-semibold mb-2">⏳ KYC Verification Pending</p>
                <p className="text-yellow-200">Your KYC is currently under review by our admin team. Once approved, you'll be able to post requirements.</p>
                <p className="text-yellow-200 text-sm mt-4">Current Status: <span className="font-bold">{kycStatus}</span></p>
              </div>
            ) : (
              <form onSubmit={handlePostRequirement} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Commodity */}
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Commodity *
                  </label>
                  <input
                    type="text"
                    name="commodity"
                    value={formData.commodity}
                    onChange={handleFormChange}
                    placeholder="e.g., Rice, Wheat, Cotton"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    required
                  />
                </motion.div>

                {/* Quantity */}
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Quantity (kg) *
                  </label>
                  <input
                    type="number"
                    name="quantity_required"
                    value={formData.quantity_required}
                    onChange={handleFormChange}
                    placeholder="e.g., 1000"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    required
                  />
                </motion.div>

                {/* Required By */}
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Required By Date *
                  </label>
                  <input
                    type="date"
                    name="required_by_date"
                    value={formData.required_by_date}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    required
                  />
                </motion.div>

                {/* Quality Spec */}
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Quality Specification
                  </label>
                  <input
                    type="text"
                    name="quality_spec"
                    value={formData.quality_spec}
                    onChange={handleFormChange}
                    placeholder="e.g., Grade A, Organic, Pesticide-free"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                  />
                </motion.div>

                {/* Price Range */}
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Min Price (₹)
                  </label>
                  <input
                    type="number"
                    name="price_min"
                    value={formData.price_min}
                    onChange={handleFormChange}
                    placeholder="e.g., 1000"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                  />
                </motion.div>

                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Max Price (₹)
                  </label>
                  <input
                    type="number"
                    name="price_max"
                    value={formData.price_max}
                    onChange={handleFormChange}
                    placeholder="e.g., 1500"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                  />
                </motion.div>

                {/* Pickup Location */}
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Pickup Location
                  </label>
                  <input
                    type="text"
                    name="pickup_location"
                    value={formData.pickup_location}
                    onChange={handleFormChange}
                    placeholder="e.g., Warehouse, Delhi"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                  />
                </motion.div>
              </div>

              {/* Special Instructions */}
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
              >
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Special Instructions
                </label>
                <textarea
                  name="special_instructions"
                  value={formData.special_instructions}
                  onChange={handleFormChange}
                  placeholder="Any special requirements or notes..."
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                />
              </motion.div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isSubmitting ? "Posting..." : "Post Requirement"}
              </motion.button>
            </form>
            )}
          </motion.div>
        )}
      </motion.div>

      {/* Applications Modal */}
      {selectedRequirement && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-800 rounded-xl p-8 max-w-2xl w-full border border-slate-700 my-6"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">
                Applications for {selectedRequirement.commodity}
              </h2>
              <button
                onClick={() => setSelectedRequirement(null)}
                className="text-gray-400 hover:text-gray-200 text-2xl"
              >
                ✕
              </button>
            </div>

            {applications.length === 0 ? (
              <p className="text-gray-400 text-center py-6">No applications yet</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {applications.map((app, idx) => (
                  <motion.div
                    key={app.application_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-slate-700 rounded-lg p-4 border-l-4 border-blue-500"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="text-white font-bold">{app.farmer_name}</p>
                        <p className="text-gray-400 text-sm">
                          {app.quantity_offered} kg, Harvest: {app.harvest_date}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {app.farmer_phone && (
                          <div className="px-3 py-1 bg-green-900/40 border border-green-600 rounded-lg text-green-300 text-sm font-semibold">
                            📱 {app.farmer_phone}
                          </div>
                        )}
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            app.status === "ACCEPTED"
                              ? "bg-green-900/30 text-green-300 border border-green-700"
                              : app.status === "REJECTED"
                              ? "bg-red-900/30 text-red-300 border border-red-700"
                              : "bg-yellow-900/30 text-yellow-300 border border-yellow-700"
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                    </div>
                    
                    {/* Accept/Reject Buttons - Only show for PENDING status */}
                    {app.status === "PENDING" && (
                      <div className="flex gap-2 mt-3">
                        <motion.button
                          onClick={() => handleAcceptApplication(app.application_id)}
                          className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors text-sm"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          ✓ Accept
                        </motion.button>
                        <motion.button
                          onClick={() => handleRejectApplication(app.application_id)}
                          className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors text-sm"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          ✕ Reject
                        </motion.button>
                      </div>
                    )}

                    {/* Payment Section - Only show for ACCEPTED status */}
                    {app.status === "ACCEPTED" && (
                      <div className="mt-4 pt-3 border-t border-slate-600">
                        <p className="text-gray-300 text-sm mb-3">
                          💰 Pay farmer for this accepted application (platform commission applies).
                        </p>
                        <div className="flex flex-col md:flex-row gap-3">
                          <input
                            type="number"
                            placeholder="Enter amount (INR)"
                            value={paymentAmount[app.application_id] || ""}
                            onChange={(e) =>
                              setPaymentAmount((prev) => ({
                                ...prev,
                                [app.application_id]: e.target.value,
                              }))
                            }
                            className="flex-1 px-4 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:border-green-500 focus:ring-2 focus:ring-green-500/30"
                          />
                          <motion.button
                            onClick={() => handlePay(app)}
                            disabled={isPaying}
                            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold disabled:opacity-60 text-sm"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            {isPaying ? "Processing..." : "💳 Pay Now"}
                          </motion.button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default CompanyDashboard;