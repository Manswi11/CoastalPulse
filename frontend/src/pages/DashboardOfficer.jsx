import { useEffect, useState } from "react";
import MapPlaceholder from "../components/MapPlaceholder";
import TrendingHazards from "../components/TrendingHazards";
import { listReports, verifyReport } from "../api/reports";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  Shield,
  Zap,
  Cloud,
} from "lucide-react";

const OFFICERS = [
  { id: "OF101", name: "Rahul Sharma" },
  { id: "OF102", name: "Aman Verma" },
  { id: "OF103", name: "Priya Singh" },
  { id: "OF104", name: "Vikas Kumar" },
  { id: "OF105", name: "Neha Patel" },
  { id: "OF106", name: "Rohit Gupta" },
];

export default function DashboardOfficer() {
  const [reports, setReports] = useState([]);
  const [weatherData, setWeatherData] = useState({});
  const [error, setError] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [selectedOfficer, setSelectedOfficer] = useState("");
  const [remarks, setRemarks] = useState("");
  const [stats, setStats] = useState({
    totalReports: 0,
    pendingValidation: 0,
    activeIncidents: 0,
    verifiedReports: 0,
    urgentReports: 0
  });

  useEffect(() => {
    const mockReports = [
      { id: 1, hazard_type: "tsunami", lat: 9.93, lng: 76.25, is_verified: "True", text: "🌊 Tsunami warning near Kochi", platform: "Twitter", user_name: "IMD_Official", timestamp: new Date(), likes: 500, language: "en" },
      { id: 2, hazard_type: "cyclone", lat: 19.07, lng: 72.87, is_verified: "False", text: "🌪 Cyclone alert in Mumbai", platform: "YouTube", user_name: "WeatherWatch", timestamp: new Date(), likes: 1200, language: "en" },
      { id: 3, hazard_type: "oil_spill", lat: 16.99, lng: 82.25, is_verified: "True", text: "⛽ Oil spill near Kakinada", platform: "Facebook", user_name: "LocalNews", timestamp: new Date(), likes: 300, language: "en" },
      { id: 4, hazard_type: "erosion", lat: 21.14, lng: 79.08, is_verified: "False", text: "🏖️ Coastal erosion reported", platform: "Instagram", user_name: "BeachLover", timestamp: new Date(), likes: 150, language: "en" },
      { id: 5, hazard_type: "high_wave", lat: 13.08, lng: 80.27, is_verified: "True", text: "🌊 High waves near Chennai Marina", platform: "Twitter", user_name: "SurfWatch", timestamp: new Date(), likes: 750, language: "en" }
    ];
    setReports(mockReports);

    const totalReports = mockReports.length;
    const pendingValidation = mockReports.filter(r => r.is_verified === 'False').length;
    const activeIncidents = mockReports.filter(r => r.hazard_type !== 'safe' && r.is_verified === 'True').length;
    const verifiedReports = mockReports.filter(r => r.is_verified === 'True').length;
    const urgentReports = mockReports.filter(r => r.hazard_type === 'cyclone' || r.hazard_type === 'tsunami').length;

    setStats({
      totalReports,
      pendingValidation,
      activeIncidents,
      verifiedReports,
      urgentReports
    });
  }, []);

  function setStatus(id, status) {
    const token = localStorage.getItem("token");
    setError(null);

    verifyReport(id, status, token)
      .then((updated) => {
        setReports((items) =>
          items.map((item) => String(item.id) === String(id) ? updated : item)
        );
      })
      .catch((err) => {
        console.error("Status update failed:", err);
        setError("Could not update report status.");
      });
  }

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    listReports(user, token, {
  status: "verified"
})
  .then((data) => {
    console.log("Officer reports:", data);
    setReports(data);
  })
      .catch((err) => {
        console.error("Error loading reports:", err);
        setError("Could not load reports.");
      });
  }, []);

  useEffect(() => {
    setStats({
      totalReports: reports.length,
      pendingValidation: reports.filter(r => r.status === "submitted" || r.status === "in_review" || r.is_verified === "False").length,
      activeIncidents: reports.filter(r => r.hazard_type !== "safe" && (r.status === "verified" || r.is_verified === "True")).length,
      verifiedReports: reports.filter(r => r.status === "verified" || r.is_verified === "True").length,
      urgentReports: reports.filter(r => ["cyclone", "tsunami", "Tsunami"].includes(r.hazard_type)).length
    });
  }, [reports]);

  async function fetchWeather(id, lat, lng) {
    const mockWeather = {
      temp: (28 + Math.random() * 5).toFixed(1),
      condition: ["Clear ☀️", "Cloudy ☁️", "Storm ⛈️", "Windy 🌬️"][Math.floor(Math.random() * 4)],
      wind: (5 + Math.random() * 20).toFixed(1)
    };
    setWeatherData(prev => ({ ...prev, [id]: mockWeather }));
  }

  const getSeverityColor = (hazardType) => {
    switch (hazardType) {
      case "cyclone":
      case "tsunami":
        return "text-red-600 bg-red-100";
      case "high_wave":
      case "oil_spill":
        return "text-orange-600 bg-orange-100";
      case "rip_current":
      case "erosion":
        return "text-yellow-600 bg-yellow-100";
      case "safe":
        return "text-green-600 bg-green-100";
      default:
        return "text-blue-600 bg-blue-100";
    }
  };

  const getSeverityIcon = (hazardType) => {
    switch (hazardType) {
      case "cyclone":
      case "tsunami":
        return "🚨";
      case "high_wave":
      case "oil_spill":
        return "⚠️";
      case "rip_current":
      case "erosion":
        return "⚡";
      case "safe":
        return "✅";
      default:
        return "ℹ️";
    }
  };


  function openDispatchModal(report) {
    setSelectedReport(report);
  }

  function getSeverityInfo(hazard) {
    switch ((hazard || "").toLowerCase()) {
      case "cyclone":
      case "tsunami":
        return {
          level: "High",
          officers: 10,
          color: "text-red-600"
        };

      case "flood":
      case "high waves":
      case "high_wave":
      case "oil spill":
      case "oil_spill":
        return {
          level: "Medium",
          officers: 5,
          color: "text-yellow-600"
        };

      default:
        return {
          level: "Low",
          officers: 2,
          color: "text-green-600"
        };
    }
  }

  return (
    <div className="space-y-6">
      {/* Officer Header */}
      <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white p-6 rounded-2xl">
        <h1 className="text-2xl font-bold mb-2">Officer Command Center</h1>
        <p className="text-red-100">Monitor and manage disaster response operations</p>
      </div>

      {error && <div className="card border-red-200 bg-red-50 text-red-700">{error}</div>}

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{stats.totalReports}</div>
          <div className="text-sm text-gray-600">Total Reports</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-yellow-600">{stats.pendingValidation}</div>
          <div className="text-sm text-gray-600">Pending Review</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{stats.activeIncidents}</div>
          <div className="text-sm text-gray-600">Active Incidents</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{stats.verifiedReports}</div>
          <div className="text-sm text-gray-600">Verified</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-purple-600">{stats.urgentReports}</div>
          <div className="text-sm text-gray-600">Urgent</div>
        </div>
      </div>

      {/* Map */}
      <MapPlaceholder reports={reports} showHeatmap={true} showMarkers={true} />

      {/* Reports for Review */}
      <div className="card p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Clock className="w-6 h-6" />
          Reports for Review
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="p-3 text-left">ID</th>
                <th className="p-3 text-left">Hazard</th>
                <th className="p-3 text-left">Severity</th>
                <th className="p-3 text-left">Location</th>
                <th className="p-3 text-left">Platform</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <>
                  <tr key={r.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-mono text-xs">{r.id}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(r.hazard_type)}`}>
                        {getSeverityIcon(r.hazard_type)} {r.hazard_type?.replace("_", " ").toUpperCase()}
                      </span>
                    </td>
                    <td className="p-3">
  <span
    className={`px-2 py-1 rounded text-xs font-medium ${
      r.severity === "High"
        ? "bg-red-100 text-red-700"
        : r.severity === "Medium"
        ? "bg-yellow-100 text-yellow-700"
        : r.severity === "Low"
        ? "bg-green-100 text-green-700"
        : "bg-gray-100 text-gray-700"
    }`}
  >
    {r.severity || "Unknown"}
  </span>
</td>
                    <td className="p-3 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      <span className="text-xs">{r.lat}, {r.lng}</span>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-1 bg-gray-100 rounded text-xs">{r.platform}</span>
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded text-xs ${r.is_verified === "True"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                          }`}
                      >
                        {r.is_verified === "True" ? "✓ Verified" : "⏳ Pending"}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        <button
                          onClick={() => {
                            alert("Emergency team dispatched successfully!");
                            setSelectedReport(null);
                          }}
                          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded"
                        >
                          Dispatch
                        </button>
                      </div>
                    </td>
                  </tr>
                  {weatherData[r.id] && (
                    <tr className="bg-blue-50">
                      <td colSpan="7" className="p-3 text-sm text-blue-800">
                        🌡 Temp: {weatherData[r.id].temp}°C | {weatherData[r.id].condition} | 💨 Wind: {weatherData[r.id].wind} km/h
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Escalation Queue */}
      <div className="card p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Zap className="w-6 h-6" />
          Escalation Queue
        </h2>
        <div className="space-y-3">
          {reports
            .filter(r => r.hazard_type === "cyclone" || r.hazard_type === "tsunami")
            .slice(0, 5)
            .map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between p-3 bg-red-50 rounded-lg border-l-4 border-red-500"
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <div>
                    <div className="font-medium">{r.hazard_type?.replace("_", " ").toUpperCase()}</div>
                    <div className="text-sm text-gray-600">{r.text?.substring(0, 80)}...</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-red-600">URGENT</div>
                  <div className="text-xs text-gray-500">{new Date(r.timestamp).toLocaleString()}</div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Lightbox Component (kept inside the same parent div) */}
      {lightbox && (
        <div
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-[90vw] max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {lightbox.type === "video" ? (
              <video
                className="max-w-full max-h-[85vh] rounded"
                controls
                autoPlay
              >
                <source src={lightbox.src} />
              </video>
            ) : (
              <img
                src={lightbox.src}
                alt="Lightbox content"
                className="max-w-full max-h-[85vh] rounded"
              />
            )}
          </div>
        </div>
      )}
      {selectedReport && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[420px]">
            <h2 className="text-2xl font-bold mb-6">
              Dispatch Emergency Team
            </h2>

            <p className="mb-3">
              <strong>Hazard:</strong> {selectedReport.hazard_type}
            </p>

            <p className="mb-3">
              <strong>Location:</strong>{" "}
              {selectedReport.location_name ||
                `${selectedReport.lat}, ${selectedReport.lng}`}
            </p>

            <p className="mb-4">
              <strong>Severity:</strong>{" "}
              <span className={getSeverityInfo(selectedReport.hazard_type).color}>
                {getSeverityInfo(selectedReport.hazard_type).level}
              </span>
            </p>

            <p className="mb-6">
              <strong>Recommended Officers:</strong>{" "}
              {getSeverityInfo(selectedReport.hazard_type).officers}
            </p>

            <div className="mb-5">
              <label className="block font-medium mb-2">
                Officer In Charge
              </label>

              <select
                value={selectedOfficer}
                onChange={(e) => setSelectedOfficer(e.target.value)}
                className="w-full border rounded-lg p-2"
              >
                <option value="">Select Officer</option>

                {OFFICERS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} ({o.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-6">
              <label className="block font-medium mb-2">
                Remarks
              </label>

              <textarea
                rows="3"
                className="w-full border rounded-lg p-2"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter any instructions..."
              />
            </div>

            <div className="flex justify-end gap-3">

              <button
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 bg-gray-300 rounded-lg"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  alert(
                    `Dispatch Successful!

Officer: ${selectedOfficer}

Team Size: ${getSeverityInfo(selectedReport.hazard_type).officers
                    }`
                  );

                  setSelectedReport(null);
                  setSelectedOfficer("");
                  setRemarks("");
                }}
                className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Dispatch
              </button>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
