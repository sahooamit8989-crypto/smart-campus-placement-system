

import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export default function CreateRecruiter() {
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleCreate = async (e) => {
    e.preventDefault();

    try {
        await axios.post(
        `${BACKEND_URL}/api/recruiter/create`,
        { companyName, email, password }
      );

      // ✅ Success Toast
      toast.success("Recruiter created successfully ✅");

      // reset form
      setCompanyName("");
      setEmail("");
      setPassword("");

    } catch (err) {
      // ❌ Error Toast
      toast.error(
        err.response?.data?.message || "Error creating recruiter ❌"
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-500 to-indigo-600 px-4">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6 sm:p-8">

        <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-800 mb-6">
          Create Recruiter
        </h2>

        <form onSubmit={handleCreate} className="space-y-5">

          {/* Company Name */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
            Company Name <span className="text-red-500">*</span>
          </label>
            <input
              type="text"
              placeholder="Enter company name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          {/* Email */}
          <div>
           <label className="block text-sm font-medium text-gray-600 mb-1">
            Recruiter Email <span className="text-red-500">*</span>
          </label>
            <input
              type="email"
              placeholder="Enter recruiter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            className="w-full bg-purple-600 text-white py-2 rounded-lg font-semibold hover:bg-purple-700 transition duration-200 cursor-pointer"
          >
            Create Recruiter
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-5">
          Admin Panel • Campus Placement System
        </p>
      </div>
    </div>
  );
}