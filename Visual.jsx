import React from "react";
import { useSelector } from "react-redux";
import { Pie } from "react-chartjs-2";
import IMapComponent from "./IMapComponent";
import useFetchEnquiries from "../../../hooks/useFetchEnquiries";

import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement
);

const Visual = () => {
  useFetchEnquiries();
  const enquiries = useSelector((state) => state.enquiry.raisedEnquiry);
  const { analytics, loading, error } = useSelector(
    (state) => state.inspectorAnalysis
  );

  if (loading)
    return (
      <div className="flex justify-center items-center h-60 text-gray-600 animate-pulse">
        Loading charts...
      </div>
    );

  if (error)
    return (
      <div className="text-center text-red-500 font-medium py-6">
        Error: {error}
      </div>
    );

  if (!analytics) return null;

  const { totalBids, wonBids, winRate } = analytics;
  const lostBids = totalBids - wonBids;

  const pieData = {
    labels: ["Won Bids", "Lost Bids"],
    datasets: [
      {
        data: [wonBids, lostBids],
        backgroundColor: ["#3B82F6", "#EF4444"],
        borderColor: ["#E0E7FF", "#FEE2E2"],
        borderWidth: 2,
        hoverOffset: 12,
      },
    ],
  };

  const pieOptions = {
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: "#374151",
          font: { size: 13 },
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: "#111827",
        titleFont: { size: 13 },
        bodyFont: { size: 12 },
        cornerRadius: 6,
        padding: 10,
      },
    },
  };

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 shadow-md border border-gray-200 rounded-2xl p-8 mt-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b border-gray-200 pb-4">
  <h2 className="text-2xl md:text-2xl font-bold text-gray-800 mb-2 md:mb-0 text-center md:text-left">
    Performance Visual Overview
  </h2>
  <div className="text-sm text-gray-500 text-center md:text-right">
    <span className="font-medium text-blue-600">{winRate}%</span> win rate this month
  </div>
</div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* PIE CHART CARD */}
        <div className="flex flex-col items-center justify-center bg-white border border-gray-200 rounded-xl shadow-sm p-6 hover:shadow-md transition">
          <h3 className="text-gray-700 font-semibold mb-4 text-lg">
            Bid Distribution
          </h3>
          <div className="w-[320px]">
            <Pie data={pieData} options={pieOptions} />
          </div>
          <p className="text-sm text-gray-500 mt-3">
            Total bids: <span className="font-semibold">{totalBids}</span>
          </p>
        </div>

        {/* MAP SECTION CARD */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition p-6 flex flex-col">
          <div className="mb-4">
            <h3 className="text-gray-700 font-semibold text-lg">
              Active Inspection Zones
            </h3>
            <p className="text-sm text-gray-500">
              Locations from recent enquiries
            </p>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-lg overflow-visible shadow-inner flex-grow relative z-[50]">
            {Array.isArray(enquiries) && enquiries.length > 0 ? (
              <div className="w-full h-[340px] relative overflow-visible">
                <IMapComponent enquiry={enquiries} />
              </div>
            ) : (
              <div className="flex items-center justify-center h-[320px] text-gray-400 italic">
                No enquiry data available.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Visual;
