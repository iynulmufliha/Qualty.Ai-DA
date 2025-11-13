import React from "react";
import { useSelector } from "react-redux";
import useFetchInspectorAnalytics from "../../../hooks/useFetchInspectorAnalytics";
import ShimmerUI from "../../ShimmerUI";
import Visual from "./Visual";

const InspectorAnalysis = () => {
  useFetchInspectorAnalytics();
  const { analytics, loading, error } = useSelector(
    (state) => state.inspectorAnalysis
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-white px-4 sm:px-6 py-10">
        <ShimmerUI />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500 text-sm px-4 sm:px-6">
        {error}
      </div>
    );
  }

  if (!analytics) return null;

  const { profile, totalBids, wonBids, totalEarnings, winRate, recentBids } =
    analytics;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 text-black animate-fade-in">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-center sm:text-left">
        Inspector Performance Overview
      </h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        {[
          { label: "Total Bids", value: totalBids },
          { label: "Won Bids", value: wonBids },
          { label: "Total Earnings", value: `₹ ${totalEarnings}`, color: "text-green-600" },
          { label: "Win Rate", value: `${winRate}%`, color: "text-blue-600" },
        ].map((card, i) => (
          <div
            key={i}
            className="bg-white shadow-md rounded-xl p-4 sm:p-5 border border-gray-200"
          >
            <p className="text-sm text-gray-500">{card.label}</p>
            <h2 className={`text-xl sm:text-2xl font-bold ${card.color || "text-black"}`}>
              {card.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Profile Section */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 sm:p-6 mb-8">
        <h2 className="text-lg sm:text-xl font-semibold mb-4">Inspector Profile</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 text-sm text-gray-700">
          <p><strong>Name:</strong> {profile.name}</p>
          <p><strong>Email:</strong> {profile.email}</p>
          <p><strong>Mobile:</strong> {profile.mobileNumber}</p>
          <p><strong>Type:</strong> {profile.inspectorType}</p>
          <p>
            <strong>Experience:</strong>{" "}
            {profile.commodities?.[0]?.experienceYears
              ? `${profile.commodities[0].experienceYears} years`
              : "—"}
          </p>
          <p>
            <strong>Commodities:</strong>{" "}
            {profile.commodities?.map((c, i) => (
              <span key={i} className="inline-block mr-2">{c.commodity}</span>
            ))}
          </p>
          <p><strong>Accepts Requests:</strong> {profile.acceptsRequests ? "Yes" : "No"}</p>
        </div>
      </div>

      {/* Visual Component */}
      <div className="mb-8">
        <Visual />
      </div>

      {/* Recent Bids Table */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 sm:p-6 overflow-x-auto mb-8">
        <h2 className="text-lg sm:text-xl font-semibold mb-4">Recent Bids</h2>
        <table className="min-w-full text-sm text-left text-gray-700">
          <thead className="bg-gray-100 uppercase text-xs text-gray-600">
            <tr>
              <th className="px-2 sm:px-4 py-2">Enquiry</th>
              <th className="px-2 sm:px-4 py-2">Amount</th>
              <th className="px-2 sm:px-4 py-2">Status</th>
              <th className="px-2 sm:px-4 py-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {recentBids.map((bid) => (
              <tr key={bid._id} className="border-t hover:bg-gray-50 transition">
                <td className="px-2 sm:px-4 py-2">{bid.enquiry?.commodityCategory || "N/A"}</td>
                <td className="px-2 sm:px-4 py-2">₹ {bid.amount}</td>
                <td className="px-2 sm:px-4 py-2 capitalize">{bid.status}</td>
                <td className="px-2 sm:px-4 py-2">{new Date(bid.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Fade-in animation styles */}
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default InspectorAnalysis;