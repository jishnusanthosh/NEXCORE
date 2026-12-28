
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  Mail,
  MapPin,
  Package,
  Edit,
  Save,
  X,
  Wallet,
  ArrowDownLeft,
  Clock,
} from "lucide-react";

import {
  getMyProfile,
  updateMyProfile,
  getMyWallet,
} from "../services/profileService";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [wallet, setWallet] = useState({
    walletBalance: 0,
    transactions: [],
  });

  const [walletLoading, setWalletLoading] = useState(true);
  const [walletError, setWalletError] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const result = await getMyProfile();

        setUser(result.user);
        setName(result.user.name);
      } catch (error) {
        setError(
          error.response?.data?.message || "Failed to load profile"
        );
      } finally {
        setLoading(false);
      }
    };

    const fetchWallet = async () => {
      try {
        const result = await getMyWallet();

        setWallet({
          walletBalance: result.walletBalance || 0,
          transactions: result.transactions || [],
        });
      } catch (error) {
        setWalletError(
          error.response?.data?.message || "Failed to load wallet"
        );
      } finally {
        setWalletLoading(false);
      }
    };

    fetchProfile();
    fetchWallet();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const result = await updateMyProfile(name);

      setUser(result.user);
      setName(result.user.name);
      setIsEditing(false);
      setMessage("Profile updated successfully!");

      const savedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...savedUser,
          name: result.user.name,
        })
      );

      window.dispatchEvent(new Event("userUpdated"));
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const totalRefunds = wallet.transactions
    .filter((transaction) => transaction.type === "Credit")
    .reduce(
      (total, transaction) => total + transaction.amount,
      0
    );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080B12] flex items-center justify-center text-white">
        Loading profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#080B12] flex flex-col items-center justify-center text-white">
        <p>{error || "Unable to load profile"}</p>

        <Link to="/" className="mt-4 text-cyan-400">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080B12] text-white px-4 py-12">
      <div className="max-w-5xl mx-auto">

        {/* PAGE HEADER */}
        <div className="mb-10">
          <p className="text-cyan-400 text-sm font-semibold tracking-widest uppercase">
            My Account
          </p>

          <h1 className="text-3xl md:text-4xl font-bold mt-2">
            My Profile
          </h1>

          <p className="text-gray-400 mt-2">
            Manage your personal information and account details.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 p-4 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400">
            {message}
          </div>
        )}

        {/* PROFILE AND QUICK LINKS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* PROFILE INFORMATION */}
          <div className="md:col-span-2 bg-[#111827] border border-gray-800 rounded-2xl p-6">

            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-semibold">
                  Personal Information
                </h2>

                <p className="text-gray-400 text-sm mt-1">
                  Your account details
                </p>
              </div>

              {!isEditing && (
                <button
                  onClick={() => {
                    setName(user.name);
                    setIsEditing(true);
                    setMessage("");
                  }}
                  className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300"
                >
                  <Edit size={17} />
                  Edit
                </button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleUpdate} className="space-y-5">

                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    Full Name
                  </label>

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    minLength={3}
                    required
                    className="w-full bg-[#080B12] border border-gray-700 rounded-lg px-4 py-3 outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full bg-[#080B12] border border-gray-800 rounded-lg px-4 py-3 text-gray-500 cursor-not-allowed"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold px-5 py-2.5 rounded-lg disabled:opacity-50"
                  >
                    <Save size={17} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setName(user.name);
                      setIsEditing(false);
                      setError("");
                    }}
                    className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 px-5 py-2.5 rounded-lg"
                  >
                    <X size={17} />
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                    <User size={22} />
                  </div>

                  <div>
                    <p className="text-gray-400 text-sm">
                      Full Name
                    </p>

                    <p className="font-medium">{user.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                    <Mail size={22} />
                  </div>

                  <div>
                    <p className="text-gray-400 text-sm">
                      Email Address
                    </p>

                    <p className="font-medium">{user.email}</p>
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* QUICK LINKS */}
          <div className="space-y-6">

            <Link
              to="/orders"
              className="block bg-[#111827] border border-gray-800 rounded-2xl p-6 hover:border-cyan-500/50 transition"
            >
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-4">
                <Package size={22} />
              </div>

              <h3 className="font-semibold text-lg">
                My Orders
              </h3>

              <p className="text-gray-400 text-sm mt-1">
                View your order history and payment details.
              </p>
            </Link>

            <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-4">
                <MapPin size={22} />
              </div>

              <h3 className="font-semibold text-lg">
                Saved Addresses
              </h3>

              <p className="text-gray-400 text-sm mt-1">
                {user.addresses?.length || 0} saved address(es)
              </p>

              <p className="text-gray-500 text-xs mt-3">
                Manage your addresses during checkout.
              </p>
            </div>

          </div>
        </div>

        {/* NEXCORE WALLET */}
        <div className="mt-8 bg-[#111827] border border-gray-800 rounded-2xl p-6 md:p-8">

          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
              <Wallet size={24} />
            </div>

            <div>
              <h2 className="text-xl font-semibold">
                NEXCORE Wallet
              </h2>

              <p className="text-gray-400 text-sm">
                Your return refund credits
              </p>
            </div>
          </div>

          {walletError && (
            <div className="mb-5 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
              {walletError}
            </div>
          )}

          {/* WALLET BALANCE */}
          <div className="bg-gradient-to-br from-[#0B2636] to-[#080B12] border border-cyan-500/20 rounded-2xl p-6">
            <p className="text-gray-400 text-sm">
              Available Wallet Balance
            </p>

            {walletLoading ? (
              <p className="text-gray-400 mt-3">
                Loading balance...
              </p>
            ) : (
              <h3 className="text-3xl md:text-4xl font-bold text-cyan-400 mt-3">
                {formatCurrency(wallet.walletBalance)}
              </h3>
            )}

            <p className="text-gray-500 text-xs mt-3">
              Refund credits are added after your returned product is collected and confirmed.
            </p>
          </div>

          {/* REFUND SUMMARY */}
          {!walletLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">

              <div className="bg-[#080B12] border border-gray-800 rounded-xl p-5">
                <p className="text-gray-400 text-sm">
                  Total Refund Credits
                </p>

                <p className="text-xl font-semibold text-green-400 mt-2">
                  {formatCurrency(totalRefunds)}
                </p>
              </div>

              <div className="bg-[#080B12] border border-gray-800 rounded-xl p-5">
                <p className="text-gray-400 text-sm">
                  Total Transactions
                </p>

                <p className="text-xl font-semibold text-white mt-2">
                  {wallet.transactions.length}
                </p>
              </div>

            </div>
          )}

          {/* TRANSACTION HISTORY */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-5">
              Wallet Transactions
            </h3>

            {walletLoading ? (
              <p className="text-gray-400 text-sm">
                Loading transactions...
              </p>
            ) : wallet.transactions.length === 0 ? (
              <div className="text-center py-10 bg-[#080B12] border border-gray-800 rounded-xl">
                <Clock
                  size={32}
                  className="mx-auto text-gray-600 mb-3"
                />

                <p className="text-gray-300 font-medium">
                  No transactions yet
                </p>

                <p className="text-gray-500 text-sm mt-2">
                  Your return refund credits will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">

                {wallet.transactions.map((transaction, index) => (
                  <div
                    key={transaction._id || index}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#080B12] border border-gray-800 rounded-xl p-4"
                  >

                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-full bg-green-500/10 flex items-center justify-center text-green-400">
                        <ArrowDownLeft size={22} />
                      </div>

                      <div>
                        <p className="font-medium">
                          {transaction.description || "Wallet Refund"}
                        </p>

                        <p className="text-gray-500 text-xs mt-1">
                          Order ID:{" "}
                          {transaction.order
                            ? String(transaction.order).slice(-8).toUpperCase()
                            : "N/A"}
                        </p>

                        <p className="text-gray-500 text-xs mt-1">
                          {formatDate(transaction.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-green-400 font-semibold">
                        +{formatCurrency(transaction.amount)}
                      </p>

                      <span className="text-xs text-green-500">
                        {transaction.type}
                      </span>
                    </div>

                  </div>
                ))}

              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default Profile;
