import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/admin";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
  `${API}/users?search=${search}&status=${status}&t=${Date.now()}`, 
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setUsers(res.data);
    } catch (err) {
      console.error("User Fetch Error:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, status]);

  const verifyUser = async (id) => {
    const token = localStorage.getItem("token");

    await axios.put(
      `${API}/verify/${id}`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );

    fetchUsers();
  };

  const rejectUser = async (id) => {
    const remarks = prompt("Enter rejection reason:");

    if (!remarks) return;

    const token = localStorage.getItem("token");

    await axios.put(
      `${API}/reject/${id}`,
      { remarks },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    fetchUsers();
  };
  const reverifyUser = async (id) => {
  const confirmAction = window.confirm(
    "Are you sure you want to move this user back to PENDING?"
  );

  if (!confirmAction) return;

  try {
    const token = localStorage.getItem("token");

    await axios.put(
      `${API}/users/${id}/reverify`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );

    alert("User moved back to pending");
    fetchUsers();
  } catch (err) {
    console.error("Reverify Error:", err);
    alert("Error updating user");
  }
};

  return (
    <div className="p-6 text-white">
      <h1 className="text-2xl font-bold mb-6">User Verification</h1>

      {/* Search + Filter */}
      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="Search name or email..."
          className="px-4 py-2 bg-gray-800 rounded w-1/3"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="px-4 py-2 bg-gray-800 rounded"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All</option>
          <option value="PENDING">Pending</option>
          <option value="VERIFIED">Verified</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-gray-900 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
  <tr>
    <th className="p-3 text-left">Name</th>
    <th>Email</th>
    <th>Status</th>
    <th>Verified By</th>
    <th>Verified At</th>
    <th>State</th>
    <th>Actions</th>
  </tr>
</thead>

          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-gray-800">
  <td className="p-3">{user.full_name}</td>
  <td>{user.email}</td>

  {/* STATUS */}
  <td>
    {user.verification_status === "VERIFIED" && (
      <span className="text-green-400">Verified</span>
    )}
    {user.verification_status === "PENDING" && (
      <span className="text-yellow-400">Pending</span>
    )}
    {user.verification_status === "REJECTED" && (
      <span className="text-red-400">Rejected</span>
    )}
  </td>

  {/* VERIFIED BY */}
  <td>{user.verified_by || "-"}</td>

  {/* VERIFIED AT */}
  <td>
    {user.verified_at
      ? new Date(user.verified_at).toLocaleString()
      : "-"}
  </td>

  {/* STATE */}
  <td>{user.state || "-"}</td>

  {/* ACTIONS */}
  <td className="space-x-2">
    {user.verification_status === "PENDING" && (
      <>
        <button
          onClick={() => verifyUser(user.id)}
          className="bg-green-600 px-3 py-1 rounded"
        >
          Approve
        </button>

        <button
          onClick={() => rejectUser(user.id)}
          className="bg-red-600 px-3 py-1 rounded"
        >
          Reject
        </button>
      </>
    )}

    {user.verification_status === "VERIFIED" && (
      <button
        onClick={() => reverifyUser(user.id)}
        className="bg-yellow-600 px-3 py-1 rounded"
      >
        Move to Pending
      </button>
    )}
  </td>
</tr> 
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}