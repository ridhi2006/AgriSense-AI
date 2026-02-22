// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";
// import agriAPI from "../../services/agri-procure-api";
// import "./LoginPage.css";

// type RoleType = "COMPANY" | "FARMER" | "ADMIN";

// const LoginPage: React.FC = () => {
//   const navigate = useNavigate();
//   const [selectedRole, setSelectedRole] = useState<RoleType | null>(null);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [showPassword, setShowPassword] = useState(false);

//   const handleLogin = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!selectedRole) {
//       setError("Please select a role");
//       return;
//     }

//     if (!email || !password) {
//       setError("Email and password are required");
//       return;
//     }

//     setIsLoading(true);
//     setError("");

//     try {
//       let response;

//       switch (selectedRole) {
//         case "COMPANY":
//           response = await agriAPI.loginCompany(email, password);
//           break;
//         case "FARMER":
//           response = await agriAPI.loginFarmer(email, password);
//           break;
//         case "ADMIN":
//           response = await agriAPI.loginAdmin(email, password);
//           break;
//         default:
//           throw new Error("Invalid role");
//       }

//       if (response.success) {
//         // Save all details to localStorage
//         localStorage.setItem("agri_procure_token", response.token);
//         localStorage.setItem("agri_procure_user_id", response.user_id || response.company_id || response.farmer_id || response.admin_id);
//         localStorage.setItem("agri_procure_role", response.role);
//         if (response.name) localStorage.setItem("agri_procure_name", response.name);
//         if (response.kyc_status) localStorage.setItem("agri_procure_kyc_status", response.kyc_status);
//         if (response.account_active !== undefined) localStorage.setItem("agri_procure_account_active", response.account_active);
        
//         // Redirect based on role
//         const dashboardRoutes: Record<RoleType, string> = {
//           COMPANY: "/company/dashboard",
//           FARMER: "/farmer/dashboard",
//           ADMIN: "/admin/dashboard",
//         };

//         navigate(dashboardRoutes[selectedRole]);
//       } else {
//         setError(response.error || "Login failed");
//       }
//     } catch (err: any) {
//       setError(err.error || "Login failed. Please try again.");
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
//       description: "Approve KYC and applications",
//       icon: "⚙️",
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
//         {/* Header */}
//         <div className="text-center mb-12">
//           <motion.h1
//             initial={{ fontSize: "2rem" }}
//             animate={{ fontSize: "2.5rem" }}
//             className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500 mb-3"
//           >
//             🌾 Agri-Procure
//           </motion.h1>
//           <p className="text-gray-400 text-lg">
//             B2B Procurement & Shared Logistics Platform
//           </p>
//         </div>

//         {/* Main Card */}
//         <motion.div className="bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
//           {/* Role Selection */}
//           {!selectedRole ? (
//             <div className="p-8">
//               <h2 className="text-2xl font-bold text-white mb-8 text-center">
//                 Select Your Role
//               </h2>

//               <div className="grid grid-cols-2 gap-4 mb-8">
//                 {roles.map((role, index) => (
//                   <motion.button
//                     key={role.id}
//                     initial={{ opacity: 0, scale: 0.8 }}
//                     animate={{ opacity: 1, scale: 1 }}
//                     transition={{ delay: index * 0.1 }}
//                     onClick={() => setSelectedRole(role.id as RoleType)}
//                     className="relative group"
//                   >
//                     <div
//                       className={`p-6 rounded-xl bg-gradient-to-br ${role.color} 
//                       transform transition-all duration-300 group-hover:scale-105 
//                       group-hover:shadow-lg text-white font-semibold`}
//                     >
//                       <div className="text-3xl mb-2">{role.icon}</div>
//                       <div className="text-sm">{role.label}</div>
//                     </div>
//                   </motion.button>
//                 ))}
//               </div>

//               <div className="text-center">
//                 <p className="text-gray-400 mb-4">Don't have an account?</p>
//                 <a
//                   href="/agri-procure/register"
//                   className="text-green-400 hover:text-green-300 transition-colors duration-300 font-semibold"
//                 >
//                   Register here →
//                 </a>
//               </div>
//             </div>
//           ) : (
//             // Login Form
//             <div className="p-8">
//               <motion.div
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 transition={{ duration: 0.3 }}
//               >
//                 <button
//                   onClick={() => {
//                     setSelectedRole(null);
//                     setEmail("");
//                     setPassword("");
//                     setError("");
//                   }}
//                   className="mb-6 text-gray-400 hover:text-gray-200 transition-colors flex items-center gap-2"
//                 >
//                   ← Back to Roles
//                 </button>

//                 <h2 className="text-2xl font-bold text-white mb-2">
//                   {roles.find((r) => r.id === selectedRole)?.label} Login
//                 </h2>
//                 <p className="text-gray-400 mb-8">
//                   {roles.find((r) => r.id === selectedRole)?.description}
//                 </p>

//                 <form onSubmit={handleLogin} className="space-y-5">
//                   {/* Email Input */}
//                   <motion.div
//                     initial={{ x: -20, opacity: 0 }}
//                     animate={{ x: 0, opacity: 1 }}
//                     transition={{ delay: 0.1 }}
//                   >
//                     <label className="block text-sm font-medium text-gray-300 mb-2">
//                       Email Address
//                     </label>
//                     <input
//                       type="email"
//                       value={email}
//                       onChange={(e) => setEmail(e.target.value)}
//                       placeholder="your@email.com"
//                       className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg 
//                         text-white placeholder-gray-500 focus:outline-none focus:border-green-500 
//                         focus:ring-2 focus:ring-green-500/30 transition-all duration-200"
//                     />
//                   </motion.div>

//                   {/* Password Input */}
//                   <motion.div
//                     initial={{ x: -20, opacity: 0 }}
//                     animate={{ x: 0, opacity: 1 }}
//                     transition={{ delay: 0.2 }}
//                   >
//                     <label className="block text-sm font-medium text-gray-300 mb-2">
//                       Password
//                     </label>
//                     <div className="relative">
//                       <input
//                         type={showPassword ? "text" : "password"}
//                         value={password}
//                         onChange={(e) => setPassword(e.target.value)}
//                         placeholder="••••••••"
//                         className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg 
//                           text-white placeholder-gray-500 focus:outline-none focus:border-green-500 
//                           focus:ring-2 focus:ring-green-500/30 transition-all duration-200"
//                       />
//                       <button
//                         type="button"
//                         onClick={() => setShowPassword(!showPassword)}
//                         className="absolute right-4 top-3 text-gray-400 hover:text-gray-200"
//                       >
//                         {showPassword ? "👁️" : "👁️‍🗨️"}
//                       </button>
//                     </div>
//                   </motion.div>

//                   {/* Error Message */}
//                   {error && (
//                     <motion.div
//                       initial={{ opacity: 0, y: -10 }}
//                       animate={{ opacity: 1, y: 0 }}
//                       className="p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm"
//                     >
//                       {error}
//                     </motion.div>
//                   )}

//                   {/* Submit Button */}
//                   <motion.button
//                     type="submit"
//                     disabled={isLoading}
//                     whileHover={{ scale: 1.02 }}
//                     whileTap={{ scale: 0.98 }}
//                     className="w-full py-3 bg-gradient-to-r from-green-500 to-blue-500 
//                       text-white font-semibold rounded-lg hover:shadow-lg 
//                       disabled:opacity-50 disabled:cursor-not-allowed 
//                       transition-all duration-300 mt-6"
//                   >
//                     {isLoading ? "Logging in..." : "Login"}
//                   </motion.button>
//                 </form>

//                 {/* Demo Credentials */}
//                 <div className="mt-6 p-4 bg-slate-700 rounded-lg">
//                   <p className="text-xs text-gray-400 mb-2">Demo Credentials:</p>
//                   <p className="text-sm text-gray-300">Register to create account</p>
//                 </div>
//               </motion.div>
//             </div>
//           )}
//         </motion.div>

//         {/* Footer */}
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.5 }}
//           className="mt-8 text-center text-gray-500 text-sm"
//         >
//           <p>Secure B2B Agricultural Platform • Powered by Crop Doctor AI</p>
//         </motion.div>
//       </motion.div>
//     </div>
//   );
// };

// export default LoginPage;



import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { loginUser } from "../../lib/authService";
import "./LoginPage.css";

type RoleType = "COMPANY" | "FARMER" | "ADMIN";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<RoleType | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const dashboardRoutes: Record<RoleType, string> = {
    COMPANY: "/company/dashboard",
    FARMER: "/farmer/dashboard",
    ADMIN: "/admin/dashboard",
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) { setError("Please select a role"); return; }
    if (!email || !password) { setError("Email and password are required"); return; }

    setIsLoading(true);
    setError("");

    try {
      // Firebase se login — reload ke baad bhi kaam karta hai ✅
      await loginUser(email, password, selectedRole);
      navigate(dashboardRoutes[selectedRole]);
    } catch (err: any) {
      const msg: string = err.message || "";
      if (msg.includes("invalid-credential") || msg.includes("wrong-password") || msg.includes("user-not-found")) {
        setError("Email ya password galat hai. Dobara try karein.");
      } else if (msg.includes("role se registered nahi")) {
        setError(err.message);
      } else if (msg.includes("too-many-requests")) {
        setError("Zyada attempts. Thodi der baad try karein.");
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const roles = [
    { id: "COMPANY", label: "Company", description: "Post crop requirements", icon: "🏢", color: "from-blue-500 to-blue-600" },
    { id: "FARMER",  label: "Farmer",  description: "Apply to requirements",  icon: "👨‍🌾", color: "from-green-500 to-green-600" },
    { id: "ADMIN",   label: "Admin",   description: "Approve KYC and applications", icon: "⚙️", color: "from-purple-500 to-purple-600" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-2xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500 mb-3">
            🌾 Agri-Procure
          </h1>
          <p className="text-gray-400 text-lg">B2B Procurement & Shared Logistics Platform</p>
        </div>

        <motion.div className="bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
          {!selectedRole ? (
            <div className="p-8">
              <h2 className="text-2xl font-bold text-white mb-8 text-center">Select Your Role</h2>
              <div className="grid grid-cols-2 gap-4 mb-8">
                {roles.map((role, index) => (
                  <motion.button
                    key={role.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => setSelectedRole(role.id as RoleType)}
                    className="relative group"
                  >
                    <div className={`p-6 rounded-xl bg-gradient-to-br ${role.color} transform transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg text-white font-semibold`}>
                      <div className="text-3xl mb-2">{role.icon}</div>
                      <div className="text-sm">{role.label}</div>
                    </div>
                  </motion.button>
                ))}
              </div>
              <div className="text-center">
                <p className="text-gray-400 mb-4">Don't have an account?</p>
                <a href="/agri-procure/register" className="text-green-400 hover:text-green-300 transition-colors duration-300 font-semibold">
                  Register here →
                </a>
              </div>
            </div>
          ) : (
            <div className="p-8">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                <button
                  onClick={() => { setSelectedRole(null); setEmail(""); setPassword(""); setError(""); }}
                  className="mb-6 text-gray-400 hover:text-gray-200 transition-colors flex items-center gap-2"
                >
                  ← Back to Roles
                </button>
                <h2 className="text-2xl font-bold text-white mb-2">{roles.find((r) => r.id === selectedRole)?.label} Login</h2>
                <p className="text-gray-400 mb-8">{roles.find((r) => r.id === selectedRole)?.description}</p>

                <form onSubmit={handleLogin} className="space-y-5">
                  <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
                    <input
                      type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com"
                      className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30 transition-all duration-200"
                    />
                  </motion.div>

                  <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                        className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30 transition-all duration-200"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-3 text-gray-400 hover:text-gray-200">
                        {showPassword ? "👁️" : "👁️‍🗨️"}
                      </button>
                    </div>
                  </motion.div>

                  {error && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm">
                      {error}
                    </motion.div>
                  )}

                  <motion.button
                    type="submit" disabled={isLoading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="w-full py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 mt-6"
                  >
                    {isLoading ? "Logging in..." : "Login"}
                  </motion.button>
                </form>
              </motion.div>
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-8 text-center text-gray-500 text-sm">
          <p>Secure B2B Agricultural Platform • Powered by Crop Doctor AI</p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default LoginPage;