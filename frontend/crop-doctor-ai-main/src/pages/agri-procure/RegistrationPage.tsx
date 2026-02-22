// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";
// import agriAPI from "../../services/agri-procure-api";
// import "./RegistrationPage.css";

// type RoleType = "COMPANY" | "FARMER" | "ADMIN";

// interface CompanyForm {
//   name: string;
//   gst_number: string;
//   contact_person: string;
//   email: string;
//   phone: string;
//   location: string;
//   password: string;
//   confirmPassword: string;
//   // KYC Fields
//   pan_number: string;
//   bank_account: string;
//   ifsc_code: string;
// }

// interface FarmerForm {
//   name: string;
//   land_acre: string;
//   crop_type: string;
//   expected_production: string;
//   harvest_date: string;
//   latitude: string;
//   longitude: string;
//   storage_available: boolean;
//   email: string;
//   phone: string;
//   password: string;
//   confirmPassword: string;
// }

// interface AdminForm {
//   name: string;
//   email: string;
//   phone: string;
//   employee_id: string;
//   department: string;
//   password: string;
//   confirmPassword: string;
// }


// const RegistrationPage: React.FC = () => {
//   const navigate = useNavigate();
//   const [selectedRole, setSelectedRole] = useState<RoleType | null>(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   // Company Form
//   const [companyForm, setCompanyForm] = useState<CompanyForm>({
//     name: "",
//     gst_number: "",
//     contact_person: "",
//     email: "",
//     phone: "",
//     location: "",
//     password: "",
//     confirmPassword: "",
//     // KYC Fields
//     pan_number: "",
//     bank_account: "",
//     ifsc_code: "",
//   });

//   // Farmer Form
//   const [farmerForm, setFarmerForm] = useState<FarmerForm>({
//     name: "",
//     land_acre: "",
//     crop_type: "",
//     expected_production: "",
//     harvest_date: "",
//     latitude: "",
//     longitude: "",
//     storage_available: false,
//     email: "",
//     phone: "",
//     password: "",
//     confirmPassword: "",
//   });

//   // Admin Form
//   const [adminForm, setAdminForm] = useState<AdminForm>({
//     name: "",
//     email: "",
//     phone: "",
//     employee_id: "",
//     department: "",
//     password: "",
//     confirmPassword: "",
//   });


//   const handleCompanyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setCompanyForm((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleFarmerChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
//   ) => {
//     const { name, type, value } = e.target as any;
//     setFarmerForm((prev) => ({
//       ...prev,
//       [name]:
//         type === "checkbox"
//           ? (e.target as HTMLInputElement).checked
//           : value,
//     }));
//   };


//   const handleCompanyRegister = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError("");
//     setSuccess("");

//     // Validation
//     if (!companyForm.name || !companyForm.email || !companyForm.password) {
//       setError("Please fill in all required fields");
//       return;
//     }

//     if (companyForm.password !== companyForm.confirmPassword) {
//       setError("Passwords do not match");
//       return;
//     }

//     if (companyForm.password.length < 6) {
//       setError("Password must be at least 6 characters");
//       return;
//     }

//     // KYC Fields Validation
//     if (!companyForm.pan_number || !companyForm.bank_account || !companyForm.ifsc_code) {
//       setError("Please fill in all KYC details (PAN, Bank Account, IFSC)");
//       return;
//     }

//     setIsLoading(true);

//     try {
//       const response = await agriAPI.registerCompany({
//         name: companyForm.name,
//         gst_number: companyForm.gst_number,
//         contact_person: companyForm.contact_person,
//         email: companyForm.email,
//         phone: companyForm.phone,
//         location: companyForm.location,
//         password: companyForm.password,
//         // KYC Fields
//         pan_number: companyForm.pan_number,
//         bank_account: companyForm.bank_account,
//         ifsc_code: companyForm.ifsc_code,
//         kyc_docs: {},
//       });

//       if (response.success) {
//         setSuccess("✅ Registration successful! Your KYC is being verified. Redirecting...");
//         setTimeout(() => navigate("/company/dashboard"), 2000);
//       } else {
//         setError(response.error || "Registration failed");
//       }
//     } catch (err: any) {
//       setError(err.message || "Registration error");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleFarmerRegister = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError("");
//     setSuccess("");

//     // Validation
//     if (!farmerForm.name || !farmerForm.email || !farmerForm.password) {
//       setError("Please fill in all required fields");
//       return;
//     }

//     if (farmerForm.password !== farmerForm.confirmPassword) {
//       setError("Passwords do not match");
//       return;
//     }

//     if (farmerForm.password.length < 6) {
//       setError("Password must be at least 6 characters");
//       return;
//     }

//     if (
//       !farmerForm.latitude ||
//       !farmerForm.longitude ||
//       isNaN(parseFloat(farmerForm.latitude)) ||
//       isNaN(parseFloat(farmerForm.longitude))
//     ) {
//       setError("Please enter valid latitude and longitude");
//       return;
//     }

//     setIsLoading(true);

//     try {
//       const response = await agriAPI.registerFarmer({
//         name: farmerForm.name,
//         land_acre: parseFloat(farmerForm.land_acre),
//         crop_type: farmerForm.crop_type,
//         expected_production: parseFloat(farmerForm.expected_production),
//         harvest_date: farmerForm.harvest_date,
//         latitude: parseFloat(farmerForm.latitude),
//         longitude: parseFloat(farmerForm.longitude),
//         storage_available: farmerForm.storage_available,
//         email: farmerForm.email,
//         phone: farmerForm.phone,
//         password: farmerForm.password,
//       });

//       if (response.success) {
//         setSuccess("Farmer registered successfully! Redirecting...");
//         setTimeout(() => navigate("/farmer/dashboard"), 2000);
//       } else {
//         setError(response.error || "Registration failed");
//       }
//     } catch (err: any) {
//       setError(err.message || "Registration error");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleAdminChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setAdminForm((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleAdminRegister = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError("");
//     setSuccess("");

//     if (!adminForm.name || !adminForm.email || !adminForm.phone) {
//       setError("Please fill in all required fields");
//       return;
//     }

//     if (adminForm.password !== adminForm.confirmPassword) {
//       setError("Passwords do not match");
//       return;
//     }

//     if (adminForm.password.length < 6) {
//       setError("Password must be at least 6 characters");
//       return;
//     }

//     if (!adminForm.employee_id || !adminForm.department) {
//       setError("Please provide Employee ID and Department");
//       return;
//     }

//     setIsLoading(true);

//     try {
//       const response = await agriAPI.registerAdmin({
//         name: adminForm.name,
//         email: adminForm.email,
//         phone: adminForm.phone,
//         employee_id: adminForm.employee_id,
//         department: adminForm.department,
//         password: adminForm.password,
//       });

//       if (response.success) {
//         setSuccess("Admin registered successfully! Redirecting...");
//         setTimeout(() => navigate("/admin/dashboard"), 2000);
//       } else {
//         setError(response.error || "Registration failed");
//       }
//     } catch (err: any) {
//       setError(err.message || "Registration error");
//     } finally {
//       setIsLoading(false);
//     }
//   };


//   const roles = [
//     {
//       id: "COMPANY",
//       label: "Company",
//       description: "Post crop requirements",
//       icon: "🏢",
//       color: "from-blue-500 to-blue-600",
//     },
//     {
//       id: "FARMER",
//       label: "Farmer",
//       description: "Apply to requirements",
//       icon: "👨‍🌾",
//       color: "from-green-500 to-green-600",
//     },
//     {
//       id: "ADMIN",
//       label: "Admin",
//       description: "Manage the platform",
//       icon: "👨‍💼",
//       color: "from-purple-500 to-purple-600",
//     },
//   ];

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.6 }}
//         className="w-full max-w-2xl"
//       >
//         {!selectedRole ? (
//           // Role Selection
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             className="bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700 p-8"
//           >
//             <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500 mb-2 text-center">
//               🌾 Agri-Procure
//             </h1>
//             <p className="text-gray-400 text-center mb-10">
//               Create your account & join the B2B platform
//             </p>

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
//               {roles.map((role, idx) => (
//                 <motion.button
//                   key={role.id}
//                   initial={{ opacity: 0, scale: 0.8 }}
//                   animate={{ opacity: 1, scale: 1 }}
//                   transition={{ delay: idx * 0.1 }}
//                   onClick={() => setSelectedRole(role.id as RoleType)}
//                   className="relative group"
//                 >
//                   <div
//                     className={`p-6 rounded-xl bg-gradient-to-br ${role.color} 
//                     transform transition-all duration-300 group-hover:scale-110 
//                     group-hover:shadow-lg text-white font-semibold h-full flex flex-col items-center justify-center`}
//                   >
//                     <div className="text-4xl mb-3">{role.icon}</div>
//                     <div className="text-base font-bold">{role.label}</div>
//                     <div className="text-xs mt-2 opacity-90">{role.description}</div>
//                   </div>
//                 </motion.button>
//               ))}
//             </div>

//             <div className="text-center">
//               <p className="text-gray-400 mb-3">Already have an account?</p>
//               <a
//                 href="/agri-procure/login"
//                 className="text-green-400 hover:text-green-300 transition-colors duration-300 font-semibold"
//               >
//                 Login here →
//               </a>
//             </div>
//           </motion.div>
//         ) : (
//           // Registration Forms
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             className="bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700"
//           >
//             <div className="p-8">
//               <button
//                 onClick={() => {
//                   setSelectedRole(null);
//                   setError("");
//                   setSuccess("");
//                 }}
//                 className="mb-6 text-gray-400 hover:text-gray-200 transition-colors flex items-center gap-2"
//               >
//                 ← Back to Roles
//               </button>

//               <h2 className="text-2xl font-bold text-white mb-2">
//                 {roles.find((r) => r.id === selectedRole)?.label} Registration
//               </h2>
//               <p className="text-gray-400 mb-8">
//                 Create your account to get started
//               </p>

//               {error && (
//                 <motion.div
//                   initial={{ opacity: 0, y: -10 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm"
//                 >
//                   {error}
//                 </motion.div>
//               )}

//               {success && (
//                 <motion.div
//                   initial={{ opacity: 0, y: -10 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg text-green-300 text-sm"
//                 >
//                   {success}
//                 </motion.div>
//               )}

//               {/* Company Registration Form */}
//               {selectedRole === "COMPANY" && (
//                 <form onSubmit={handleCompanyRegister} className="space-y-4">
//                   {/* Basic Company Information */}
//                   <div className="bg-slate-700/30 border border-slate-600 rounded-lg p-4 mb-4">
//                     <h3 className="text-white font-semibold mb-2">📋 Company Information</h3>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                       <input
//                         type="text"
//                         name="name"
//                         value={companyForm.name}
//                         onChange={handleCompanyChange}
//                         placeholder="Company Name *"
//                         className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
//                         required
//                       />
//                       <input
//                         type="text"
//                         name="gst_number"
//                         value={companyForm.gst_number}
//                         onChange={handleCompanyChange}
//                         placeholder="GST Number (15 chars) *"
//                         className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
//                         required
//                       />
//                       <input
//                         type="text"
//                         name="contact_person"
//                         value={companyForm.contact_person}
//                         onChange={handleCompanyChange}
//                         placeholder="Contact Person *"
//                         className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
//                         required
//                       />
//                       <input
//                         type="email"
//                         name="email"
//                         value={companyForm.email}
//                         onChange={handleCompanyChange}
//                         placeholder="Email *"
//                         className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
//                         required
//                       />
//                       <input
//                         type="tel"
//                         name="phone"
//                         value={companyForm.phone}
//                         onChange={handleCompanyChange}
//                         placeholder="Phone (10 digits) *"
//                         className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
//                         required
//                       />
//                       <input
//                         type="text"
//                         name="location"
//                         value={companyForm.location}
//                         onChange={handleCompanyChange}
//                         placeholder="Location *"
//                         className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
//                         required
//                       />
//                     </div>
//                   </div>

//                   {/* KYC Information - Required for Registration */}
//                   <div className="bg-blue-900/20 border border-blue-600 rounded-lg p-4 mb-4">
//                     <h3 className="text-blue-300 font-semibold mb-2">🔐 KYC Verification (Required)</h3>
//                     <p className="text-blue-200 text-sm mb-4">Complete KYC details during registration for faster verification</p>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                       <input
//                         type="text"
//                         name="pan_number"
//                         value={companyForm.pan_number}
//                         onChange={handleCompanyChange}
//                         placeholder="PAN Number (10 chars) *"
//                         className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
//                         required
//                       />
//                       <input
//                         type="text"
//                         name="bank_account"
//                         value={companyForm.bank_account}
//                         onChange={handleCompanyChange}
//                         placeholder="Bank Account Number *"
//                         className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
//                         required
//                       />
//                       <input
//                         type="text"
//                         name="ifsc_code"
//                         value={companyForm.ifsc_code}
//                         onChange={handleCompanyChange}
//                         placeholder="IFSC Code (11 chars) *"
//                         className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
//                         required
//                       />
//                     </div>
//                   </div>

//                   {/* Password Fields */}
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <input
//                       type="password"
//                       name="password"
//                       value={companyForm.password}
//                       onChange={handleCompanyChange}
//                       placeholder="Password (min 6 chars) *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
//                       required
//                     />
//                     <input
//                       type="password"
//                       name="confirmPassword"
//                       value={companyForm.confirmPassword}
//                       onChange={handleCompanyChange}
//                       placeholder="Confirm Password *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
//                       required
//                     />
//                   </div>

//                   <motion.button
//                     type="submit"
//                     disabled={isLoading}
//                     className="w-full mt-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50 transition-all"
//                     whileHover={{ scale: 1.02 }}
//                     whileTap={{ scale: 0.98 }}
//                   >
//                     {isLoading ? "Registering & Verifying KYC..." : "Register Company"}
//                   </motion.button>
//                 </form>
//               )}

//               {/* Farmer Registration Form */}
//               {selectedRole === "FARMER" && (
//                 <form onSubmit={handleFarmerRegister} className="space-y-4">
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <input
//                       type="text"
//                       name="name"
//                       value={farmerForm.name}
//                       onChange={handleFarmerChange}
//                       placeholder="Full Name *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
//                       required
//                     />
//                     <input
//                       type="email"
//                       name="email"
//                       value={farmerForm.email}
//                       onChange={handleFarmerChange}
//                       placeholder="Email *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
//                       required
//                     />
//                     <input
//                       type="tel"
//                       name="phone"
//                       value={farmerForm.phone}
//                       onChange={handleFarmerChange}
//                       placeholder="Phone"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
//                     />
//                     <input
//                       type="number"
//                       name="land_acre"
//                       value={farmerForm.land_acre}
//                       onChange={handleFarmerChange}
//                       placeholder="Land (acres)"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
//                     />
//                     <select
//                       name="crop_type"
//                       value={farmerForm.crop_type}
//                       onChange={handleFarmerChange}
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
//                     >
//                       <option>Select Crop Type</option>
//                       <option>Rice</option>
//                       <option>Wheat</option>
//                       <option>Cotton</option>
//                       <option>Tomato</option>
//                       <option>Potato</option>
//                       <option>Pepper</option>
//                       <option>Other</option>
//                     </select>
//                     <input
//                       type="number"
//                       name="expected_production"
//                       value={farmerForm.expected_production}
//                       onChange={handleFarmerChange}
//                       placeholder="Expected Production (kg)"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
//                     />
//                     <input
//                       type="date"
//                       name="harvest_date"
//                       value={farmerForm.harvest_date}
//                       onChange={handleFarmerChange}
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
//                     />
//                     <input
//                       type="number"
//                       step="0.0001"
//                       name="latitude"
//                       value={farmerForm.latitude}
//                       onChange={handleFarmerChange}
//                       placeholder="Latitude *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
//                       required
//                     />
//                     <input
//                       type="number"
//                       step="0.0001"
//                       name="longitude"
//                       value={farmerForm.longitude}
//                       onChange={handleFarmerChange}
//                       placeholder="Longitude *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
//                       required
//                     />
//                     <input
//                       type="password"
//                       name="password"
//                       value={farmerForm.password}
//                       onChange={handleFarmerChange}
//                       placeholder="Password *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
//                       required
//                     />
//                     <input
//                       type="password"
//                       name="confirmPassword"
//                       value={farmerForm.confirmPassword}
//                       onChange={handleFarmerChange}
//                       placeholder="Confirm Password *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
//                       required
//                     />
//                   </div>

//                   <label className="flex items-center gap-3 text-gray-300">
//                     <input
//                       type="checkbox"
//                       name="storage_available"
//                       checked={farmerForm.storage_available}
//                       onChange={handleFarmerChange}
//                       className="w-4 h-4"
//                     />
//                     Storage Available
//                   </label>

//                   <motion.button
//                     type="submit"
//                     disabled={isLoading}
//                     className="w-full mt-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50 transition-all"
//                     whileHover={{ scale: 1.02 }}
//                     whileTap={{ scale: 0.98 }}
//                   >
//                     {isLoading ? "Registering..." : "Register Farmer"}
//                   </motion.button>
//                 </form>
//               )}

//               {/* Admin Registration Form */}
//               {selectedRole === "ADMIN" && (
//                 <form onSubmit={handleAdminRegister} className="space-y-4">
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <input
//                       type="text"
//                       name="name"
//                       value={adminForm.name}
//                       onChange={handleAdminChange}
//                       placeholder="Full Name *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
//                       required
//                     />
//                     <input
//                       type="email"
//                       name="email"
//                       value={adminForm.email}
//                       onChange={handleAdminChange}
//                       placeholder="Email *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
//                       required
//                     />
//                     <input
//                       type="tel"
//                       name="phone"
//                       value={adminForm.phone}
//                       onChange={handleAdminChange}
//                       placeholder="Phone *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
//                       required
//                     />
//                     <input
//                       type="text"
//                       name="employee_id"
//                       value={adminForm.employee_id}
//                       onChange={handleAdminChange}
//                       placeholder="Employee ID *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
//                       required
//                     />
//                     <input
//                       type="text"
//                       name="department"
//                       value={adminForm.department}
//                       onChange={handleAdminChange}
//                       placeholder="Department *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
//                       required
//                     />
//                     <input
//                       type="password"
//                       name="password"
//                       value={adminForm.password}
//                       onChange={handleAdminChange}
//                       placeholder="Password *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
//                       required
//                     />
//                     <input
//                       type="password"
//                       name="confirmPassword"
//                       value={adminForm.confirmPassword}
//                       onChange={handleAdminChange}
//                       placeholder="Confirm Password *"
//                       className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
//                       required
//                     />
//                   </div>

//                   <motion.button
//                     type="submit"
//                     disabled={isLoading}
//                     className="w-full mt-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50 transition-all"
//                     whileHover={{ scale: 1.02 }}
//                     whileTap={{ scale: 0.98 }}
//                   >
//                     {isLoading ? "Registering..." : "Register as Admin"}
//                   </motion.button>
//                 </form>
//               )}

//             </div>
//           </motion.div>
//         )}
//       </motion.div>
//     </div>
//   );
// };

// export default RegistrationPage;



import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { registerUser } from "../../lib/authService";
import "./RegistrationPage.css";

type RoleType = "COMPANY" | "FARMER" | "ADMIN";

interface CompanyForm {
  name: string; gst_number: string; contact_person: string;
  email: string; phone: string; location: string;
  password: string; confirmPassword: string;
  pan_number: string; bank_account: string; ifsc_code: string;
}
interface FarmerForm {
  name: string; land_acre: string; crop_type: string;
  expected_production: string; harvest_date: string;
  latitude: string; longitude: string; storage_available: boolean;
  email: string; phone: string; password: string; confirmPassword: string;
}
interface AdminForm {
  name: string; email: string; phone: string;
  employee_id: string; department: string;
  password: string; confirmPassword: string;
}

const RegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<RoleType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [companyForm, setCompanyForm] = useState<CompanyForm>({
    name: "", gst_number: "", contact_person: "", email: "", phone: "",
    location: "", password: "", confirmPassword: "",
    pan_number: "", bank_account: "", ifsc_code: "",
  });
  const [farmerForm, setFarmerForm] = useState<FarmerForm>({
    name: "", land_acre: "", crop_type: "", expected_production: "",
    harvest_date: "", latitude: "", longitude: "", storage_available: false,
    email: "", phone: "", password: "", confirmPassword: "",
  });
  const [adminForm, setAdminForm] = useState<AdminForm>({
    name: "", email: "", phone: "", employee_id: "", department: "",
    password: "", confirmPassword: "",
  });

  const handleCompanyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCompanyForm((prev) => ({ ...prev, [name]: value }));
  };
  const handleFarmerChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, type, value } = e.target as any;
    setFarmerForm((prev) => ({ ...prev, [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value }));
  };
  const handleAdminChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAdminForm((prev) => ({ ...prev, [name]: value }));
  };

  // ── COMPANY REGISTER ─────────────────────────────────────────
  const handleCompanyRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setSuccess("");

    if (!companyForm.name || !companyForm.email || !companyForm.password) {
      setError("Please fill in all required fields"); return;
    }
    if (companyForm.password !== companyForm.confirmPassword) {
      setError("Passwords do not match"); return;
    }
    if (companyForm.password.length < 6) {
      setError("Password must be at least 6 characters"); return;
    }
    if (!companyForm.pan_number || !companyForm.bank_account || !companyForm.ifsc_code) {
      setError("Please fill in all KYC details"); return;
    }

    setIsLoading(true);
    try {
      // Firebase mein register karo — permanently save hoga ✅
      await registerUser(companyForm.email, companyForm.password, "COMPANY", {
        name: companyForm.name,
        gst_number: companyForm.gst_number,
        contact_person: companyForm.contact_person,
        phone: companyForm.phone,
        location: companyForm.location,
        pan_number: companyForm.pan_number,
        bank_account: companyForm.bank_account,
        ifsc_code: companyForm.ifsc_code,
        kyc_status: "PENDING",
      });
      setSuccess("✅ Registration successful! KYC verification pending. Redirecting...");
      setTimeout(() => navigate("/company/dashboard"), 2000);
    } catch (err: any) {
      const msg: string = err.message || "";
      if (msg.includes("email-already-in-use")) {
        setError("Yeh email already registered hai. Login karein.");
      } else {
        setError(err.message || "Registration failed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ── FARMER REGISTER ──────────────────────────────────────────
  const handleFarmerRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setSuccess("");

    if (!farmerForm.name || !farmerForm.email || !farmerForm.password) {
      setError("Please fill in all required fields"); return;
    }
    if (farmerForm.password !== farmerForm.confirmPassword) {
      setError("Passwords do not match"); return;
    }
    if (farmerForm.password.length < 6) {
      setError("Password must be at least 6 characters"); return;
    }
    if (!farmerForm.latitude || !farmerForm.longitude || isNaN(parseFloat(farmerForm.latitude)) || isNaN(parseFloat(farmerForm.longitude))) {
      setError("Please enter valid latitude and longitude"); return;
    }

    setIsLoading(true);
    try {
      await registerUser(farmerForm.email, farmerForm.password, "FARMER", {
        name: farmerForm.name,
        phone: farmerForm.phone,
        land_acre: parseFloat(farmerForm.land_acre),
        crop_type: farmerForm.crop_type,
        expected_production: parseFloat(farmerForm.expected_production),
        harvest_date: farmerForm.harvest_date,
        latitude: parseFloat(farmerForm.latitude),
        longitude: parseFloat(farmerForm.longitude),
        storage_available: farmerForm.storage_available,
      });
      setSuccess("✅ Farmer registered successfully! Redirecting...");
      setTimeout(() => navigate("/farmer/dashboard"), 2000);
    } catch (err: any) {
      const msg: string = err.message || "";
      if (msg.includes("email-already-in-use")) {
        setError("Yeh email already registered hai. Login karein.");
      } else {
        setError(err.message || "Registration failed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ── ADMIN REGISTER ───────────────────────────────────────────
  const handleAdminRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setSuccess("");

    if (!adminForm.name || !adminForm.email || !adminForm.phone) {
      setError("Please fill in all required fields"); return;
    }
    if (adminForm.password !== adminForm.confirmPassword) {
      setError("Passwords do not match"); return;
    }
    if (adminForm.password.length < 6) {
      setError("Password must be at least 6 characters"); return;
    }
    if (!adminForm.employee_id || !adminForm.department) {
      setError("Please provide Employee ID and Department"); return;
    }

    setIsLoading(true);
    try {
      await registerUser(adminForm.email, adminForm.password, "ADMIN", {
        name: adminForm.name,
        phone: adminForm.phone,
        employee_id: adminForm.employee_id,
        department: adminForm.department,
      });
      setSuccess("✅ Admin registered successfully! Redirecting...");
      setTimeout(() => navigate("/admin/dashboard"), 2000);
    } catch (err: any) {
      const msg: string = err.message || "";
      if (msg.includes("email-already-in-use")) {
        setError("Yeh email already registered hai. Login karein.");
      } else {
        setError(err.message || "Registration failed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const roles = [
    { id: "COMPANY", label: "Company", description: "Post crop requirements", icon: "🏢", color: "from-blue-500 to-blue-600" },
    { id: "FARMER",  label: "Farmer",  description: "Apply to requirements",  icon: "👨‍🌾", color: "from-green-500 to-green-600" },
    { id: "ADMIN",   label: "Admin",   description: "Manage the platform",     icon: "👨‍💼", color: "from-purple-500 to-purple-600" },
  ];

  const inputCls = (focus: string) =>
    `px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none ${focus}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-2xl">
        {!selectedRole ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700 p-8">
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500 mb-2 text-center">🌾 Agri-Procure</h1>
            <p className="text-gray-400 text-center mb-10">Create your account & join the B2B platform</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {roles.map((role, idx) => (
                <motion.button key={role.id} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: idx * 0.1 }}
                  onClick={() => setSelectedRole(role.id as RoleType)} className="relative group"
                >
                  <div className={`p-6 rounded-xl bg-gradient-to-br ${role.color} transform transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg text-white font-semibold h-full flex flex-col items-center justify-center`}>
                    <div className="text-4xl mb-3">{role.icon}</div>
                    <div className="text-base font-bold">{role.label}</div>
                    <div className="text-xs mt-2 opacity-90">{role.description}</div>
                  </div>
                </motion.button>
              ))}
            </div>
            <div className="text-center">
              <p className="text-gray-400 mb-3">Already have an account?</p>
              <a href="/agri-procure/login" className="text-green-400 hover:text-green-300 transition-colors duration-300 font-semibold">Login here →</a>
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
            <div className="p-8">
              <button onClick={() => { setSelectedRole(null); setError(""); setSuccess(""); }} className="mb-6 text-gray-400 hover:text-gray-200 transition-colors flex items-center gap-2">
                ← Back to Roles
              </button>
              <h2 className="text-2xl font-bold text-white mb-2">{roles.find((r) => r.id === selectedRole)?.label} Registration</h2>
              <p className="text-gray-400 mb-8">Create your account to get started</p>

              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm">
                  {error}
                </motion.div>
              )}
              {success && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg text-green-300 text-sm">
                  {success}
                </motion.div>
              )}

              {/* ── COMPANY FORM ── */}
              {selectedRole === "COMPANY" && (
                <form onSubmit={handleCompanyRegister} className="space-y-4">
                  <div className="bg-slate-700/30 border border-slate-600 rounded-lg p-4">
                    <h3 className="text-white font-semibold mb-3">📋 Company Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        { name: "name", placeholder: "Company Name *", type: "text" },
                        { name: "gst_number", placeholder: "GST Number (15 chars) *", type: "text" },
                        { name: "contact_person", placeholder: "Contact Person *", type: "text" },
                        { name: "email", placeholder: "Email *", type: "email" },
                        { name: "phone", placeholder: "Phone (10 digits) *", type: "tel" },
                        { name: "location", placeholder: "Location *", type: "text" },
                      ].map((f) => (
                        <input key={f.name} type={f.type} name={f.name} value={(companyForm as any)[f.name]}
                          onChange={handleCompanyChange} placeholder={f.placeholder}
                          className={inputCls("focus:border-blue-500")} required />
                      ))}
                    </div>
                  </div>

                  <div className="bg-blue-900/20 border border-blue-600 rounded-lg p-4">
                    <h3 className="text-blue-300 font-semibold mb-2">🔐 KYC Verification (Required)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        { name: "pan_number", placeholder: "PAN Number (10 chars) *" },
                        { name: "bank_account", placeholder: "Bank Account Number *" },
                        { name: "ifsc_code", placeholder: "IFSC Code (11 chars) *" },
                      ].map((f) => (
                        <input key={f.name} type="text" name={f.name} value={(companyForm as any)[f.name]}
                          onChange={handleCompanyChange} placeholder={f.placeholder}
                          className={inputCls("focus:border-blue-500")} required />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="password" name="password" value={companyForm.password} onChange={handleCompanyChange}
                      placeholder="Password (min 6 chars) *" className={inputCls("focus:border-blue-500")} required />
                    <input type="password" name="confirmPassword" value={companyForm.confirmPassword} onChange={handleCompanyChange}
                      placeholder="Confirm Password *" className={inputCls("focus:border-blue-500")} required />
                  </div>

                  <motion.button type="submit" disabled={isLoading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="w-full mt-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50 transition-all">
                    {isLoading ? "Registering..." : "Register Company"}
                  </motion.button>
                </form>
              )}

              {/* ── FARMER FORM ── */}
              {selectedRole === "FARMER" && (
                <form onSubmit={handleFarmerRegister} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" name="name" value={farmerForm.name} onChange={handleFarmerChange} placeholder="Full Name *" className={inputCls("focus:border-green-500")} required />
                    <input type="email" name="email" value={farmerForm.email} onChange={handleFarmerChange} placeholder="Email *" className={inputCls("focus:border-green-500")} required />
                    <input type="tel" name="phone" value={farmerForm.phone} onChange={handleFarmerChange} placeholder="Phone" className={inputCls("focus:border-green-500")} />
                    <input type="number" name="land_acre" value={farmerForm.land_acre} onChange={handleFarmerChange} placeholder="Land (acres)" className={inputCls("focus:border-green-500")} />
                    <select name="crop_type" value={farmerForm.crop_type} onChange={handleFarmerChange} className={inputCls("focus:border-green-500")}>
                      <option>Select Crop Type</option>
                      {["Rice","Wheat","Cotton","Tomato","Potato","Pepper","Other"].map(c => <option key={c}>{c}</option>)}
                    </select>
                    <input type="number" name="expected_production" value={farmerForm.expected_production} onChange={handleFarmerChange} placeholder="Expected Production (kg)" className={inputCls("focus:border-green-500")} />
                    <input type="date" name="harvest_date" value={farmerForm.harvest_date} onChange={handleFarmerChange} className={inputCls("focus:border-green-500")} />
                    <input type="number" step="0.0001" name="latitude" value={farmerForm.latitude} onChange={handleFarmerChange} placeholder="Latitude *" className={inputCls("focus:border-green-500")} required />
                    <input type="number" step="0.0001" name="longitude" value={farmerForm.longitude} onChange={handleFarmerChange} placeholder="Longitude *" className={inputCls("focus:border-green-500")} required />
                    <input type="password" name="password" value={farmerForm.password} onChange={handleFarmerChange} placeholder="Password *" className={inputCls("focus:border-green-500")} required />
                    <input type="password" name="confirmPassword" value={farmerForm.confirmPassword} onChange={handleFarmerChange} placeholder="Confirm Password *" className={inputCls("focus:border-green-500")} required />
                  </div>
                  <label className="flex items-center gap-3 text-gray-300">
                    <input type="checkbox" name="storage_available" checked={farmerForm.storage_available} onChange={handleFarmerChange} className="w-4 h-4" />
                    Storage Available
                  </label>
                  <motion.button type="submit" disabled={isLoading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="w-full mt-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50 transition-all">
                    {isLoading ? "Registering..." : "Register Farmer"}
                  </motion.button>
                </form>
              )}

              {/* ── ADMIN FORM ── */}
              {selectedRole === "ADMIN" && (
                <form onSubmit={handleAdminRegister} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" name="name" value={adminForm.name} onChange={handleAdminChange} placeholder="Full Name *" className={inputCls("focus:border-purple-500")} required />
                    <input type="email" name="email" value={adminForm.email} onChange={handleAdminChange} placeholder="Email *" className={inputCls("focus:border-purple-500")} required />
                    <input type="tel" name="phone" value={adminForm.phone} onChange={handleAdminChange} placeholder="Phone *" className={inputCls("focus:border-purple-500")} required />
                    <input type="text" name="employee_id" value={adminForm.employee_id} onChange={handleAdminChange} placeholder="Employee ID *" className={inputCls("focus:border-purple-500")} required />
                    <input type="text" name="department" value={adminForm.department} onChange={handleAdminChange} placeholder="Department *" className={inputCls("focus:border-purple-500")} required />
                    <input type="password" name="password" value={adminForm.password} onChange={handleAdminChange} placeholder="Password *" className={inputCls("focus:border-purple-500")} required />
                    <input type="password" name="confirmPassword" value={adminForm.confirmPassword} onChange={handleAdminChange} placeholder="Confirm Password *" className={inputCls("focus:border-purple-500")} required />
                  </div>
                  <motion.button type="submit" disabled={isLoading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="w-full mt-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50 transition-all">
                    {isLoading ? "Registering..." : "Register as Admin"}
                  </motion.button>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default RegistrationPage;