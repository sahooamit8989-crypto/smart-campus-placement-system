

import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { X } from "lucide-react";

const Applications = () => {
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingAppId, setEditingAppId] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [resumeModal, setResumeModal] = useState({ open: false, url: "" });

  /* ================= FETCH APPLICATIONS ================= */
  const fetchApplications = async () => {
    try {
      const res = await axios.get(`${BACKEND_URL}/api/apply`);
      setApplications(res.data.applications || []);
    } catch (error) {
      toast.error("Failed to fetch applications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  /* ================= UPDATE STATUS ================= */
  const handleUpdateStatus = async (id) => {
    if (!newStatus) {
      toast.error("Please select a status");
      return;
    }

    try {
      await axios.put(`${BACKEND_URL}/api/apply/${id}/status`, {
        status: newStatus,
      });

      toast.success("Status updated successfully");
      setEditingAppId(null);
      setNewStatus("");
      fetchApplications();
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?"))
      return;

    try {
      await axios.delete(`${BACKEND_URL}/api/apply/${id}`);
      toast.success("Application deleted successfully");
      fetchApplications();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    }
  };

  /* ================= FILE TYPE ================= */
  const isPDF = (url) => url?.toLowerCase().includes(".pdf");

  const isImage = (url) =>
    url?.toLowerCase().match(/\.(jpg|jpeg|png|webp)$/);

  return (
    <main className="pt-20 min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          Applications Dashboard
        </h1>

        {/* Table */}
        <div className="bg-white rounded-xl shadow overflow-x-auto">
          {loading ? (
            <p className="p-6 text-center">Loading...</p>
          ) : (
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Student</th>
                  <th className="px-6 py-3 text-left font-semibold">Company</th>
                  <th className="px-6 py-3 text-left font-semibold">Role</th>
                  <th className="px-6 py-3 text-left font-semibold">Resume</th>
                  <th className="px-6 py-3 text-left font-semibold">Status</th>
                  <th className="px-6 py-3 text-left font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-gray-50">

                    <td className="px-6 py-4">
                      {app.studentDetails?.name}
                    </td>

                    <td className="px-6 py-4">
                      {app.company?.companyName}
                    </td>

                    <td className="px-6 py-4">
                      {app.company?.role}
                    </td>

                    {/* ================= RESUME ================= */}
                    <td className="px-6 py-4">
                      {isPDF(app.studentDetails?.resume) ? (
                        <a
                          href={`${app.studentDetails?.resume}?fl_attachment=true`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-600 hover:underline font-medium"
                        >
                          Download PDF
                        </a>
                      ) : isImage(app.studentDetails?.resume) ? (
                        <button
                          onClick={() =>
                            setResumeModal({
                              open: true,
                              url: app.studentDetails?.resume,
                            })
                          }
                          className="text-blue-600 hover:underline font-medium"
                        >
                          View Image
                        </button>
                      ) : (
                        <span className="text-gray-400">No File</span>
                      )}
                    </td>

                    {/* ================= STATUS ================= */}
                    <td className="px-6 py-4">
                      {editingAppId === app._id ? (
                        <select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value)}
                          className="border px-2 py-1 rounded"
                        >
                          <option value="">Select Status</option>
                          <option value="Applied">Applied</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Selected">Selected</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      ) : (
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            app.status === "Selected"
                              ? "bg-green-100 text-green-700"
                              : app.status === "Rejected"
                              ? "bg-red-100 text-red-700"
                              : app.status === "Shortlisted"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {app.status}
                        </span>
                      )}
                    </td>

                    {/* ================= ACTIONS ================= */}
                    <td className="px-6 py-4 space-x-2">
                      {editingAppId === app._id ? (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(app._id)}
                            className="text-green-600 hover:underline"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingAppId(null)}
                            className="text-red-600 hover:underline"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              setEditingAppId(app._id);
                              setNewStatus(app.status);
                            }}
                            className="text-blue-600 hover:underline"
                          >
                            Update
                          </button>

                          <button
                            onClick={() => handleDelete(app._id)}
                            className="text-red-600 hover:underline"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ================= IMAGE MODAL ================= */}
      {resumeModal.open && (
        <div
          className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50"
          onClick={() => setResumeModal({ open: false, url: "" })}
        >
          <div
            className="bg-white rounded-xl max-w-4xl w-full p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-4 right-4"
              onClick={() => setResumeModal({ open: false, url: "" })}
            >
              <X size={24} />
            </button>

            <h2 className="text-xl font-bold mb-4 text-center">
              Image Preview
            </h2>

            <img
              src={resumeModal.url}
              alt="Resume"
              className="w-full max-h-[80vh] object-contain"
            />
          </div>
        </div>
      )}
    </main>
  );
};

export default Applications;