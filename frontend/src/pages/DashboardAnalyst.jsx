import { useEffect, useState } from "react";
import MapPlaceholder from "../components/MapPlaceholder";
import {
    Clock,
    MapPin,
    CheckCircle,
    XCircle,
} from "lucide-react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    AreaChart,
    Area,
    ResponsiveContainer,
} from "recharts";
import {
    TrendingUp,
    Download,
    BarChart3,
    Map,
    Brain,
    Target,
    Filter,
    RefreshCw
} from "lucide-react";
import { getMetrics, listReports, verifyReport } from "../api/reports";

export default function DashboardAnalyst() {
    const [reports, setReports] = useState([]);
    const [trendData, setTrendData] = useState([]);
    const [locationData, setLocationData] = useState([]);
    const [verificationData, setVerificationData] = useState([]);
    const [sentimentData, setSentimentData] = useState([]);
    const [keywordData, setKeywordData] = useState([]);
    const [performanceMetrics, setPerformanceMetrics] = useState({});
    const [predictionData, setPredictionData] = useState([]);
    const [error, setError] = useState(null);
    const [selectedReport, setSelectedReport] = useState(null);
    const [selectedSeverity, setSelectedSeverity] = useState("");

    function setStatus(id, status, severity = null) {
        const token = localStorage.getItem("token");
        setError(null);

        verifyReport(id, status, severity, token)
            .then((updated) => {
                setReports((items) =>
                    items.map((item) =>
                        String(item.id) === String(id) ? updated : item
                    )
                );
            })
            .catch((err) => {
                console.error("Status update failed:", err);
                setError("Could not update report status.");
            });
    }


    useEffect(() => {

        setTrendData([
            { month: "Jan", count: 12 },
            { month: "Feb", count: 18 },
            { month: "Mar", count: 25 },
            { month: "Apr", count: 20 },
            { month: "May", count: 30 },
            { month: "Jun", count: 28 },
        ]);


        setLocationData([
            { location: "Chennai", count: 15 },
            { location: "Mumbai", count: 10 },
            { location: "Kochi", count: 8 },
            { location: "Odisha", count: 12 },
            { location: "Goa", count: 6 },
            { location: "Visakhapatnam", count: 9 },
        ]);


        setVerificationData([
            { status: "Verified", count: 20 },
            { status: "Pending", count: 10 },
            { status: "Rejected", count: 5 },
        ]);


        setSentimentData([
            { sentiment: "Positive", count: 40 },
            { sentiment: "Neutral", count: 25 },
            { sentiment: "Negative", count: 15 },
        ]);


        setKeywordData([
            { word: "Cyclone", count: 120 },
            { word: "Tsunami", count: 80 },
            { word: "Flood", count: 95 },
            { word: "Erosion", count: 60 },
            { word: "OilSpill", count: 45 },
        ]);


        setPerformanceMetrics({
            totalReports: 50,
            verifiedReports: 30,
            avgVerificationTime: 2.5,
            reportVolume: 50,
            responseTime: 1.2,
            verificationRate: 60,
        });


        setPredictionData([
            { month: "Current", reports: 28 },
            { month: "Next Month", reports: 31 },
            { month: "2 Months", reports: 34 },
            { month: "3 Months", reports: 33 },
        ]);
    }, []);

    useEffect(() => {
        const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user") || "null");

        Promise.all([
            listReports(user, token, { limit: 100 }),
            getMetrics(token)
        ])
            .then(([liveReports, metrics]) => {
                setReports(liveReports);

                const byEvent = metrics.byEvent || [];
                const byStatus = metrics.byStatus || [];
                const verified = Number(byStatus.find(item => item.status === "verified")?.count || 0);
                const total = Number(metrics.totals || liveReports.length || 0);

                setKeywordData(byEvent.map(item => ({ word: item.event_type, count: Number(item.count) })));
                setVerificationData(byStatus.map(item => ({ status: item.status, count: Number(item.count) })));
                setLocationData(
                    Object.entries(liveReports.reduce((acc, report) => {
                        const key = report.location_name || "Unknown";
                        acc[key] = (acc[key] || 0) + 1;
                        return acc;
                    }, {})).map(([location, count]) => ({ location, count }))
                );
                setTrendData(
                    Object.entries(liveReports.reduce((acc, report) => {
                        const day = new Date(report.created_at || report.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" });
                        acc[day] = (acc[day] || 0) + 1;
                        return acc;
                    }, {})).map(([month, count]) => ({ month, count }))
                );
                setPerformanceMetrics({
                    totalReports: total,
                    verifiedReports: verified,
                    avgVerificationTime: "N/A",
                    reportVolume: liveReports.length,
                    responseTime: "N/A",
                    verificationRate: total ? Math.round((verified / total) * 100) : 0,
                });
            })
            .catch((err) => {
                console.error("Error loading analytics:", err);
                setError("Could not load live analytics.");
            });
    }, []);

    const COLORS = ["#4ade80", "#facc15", "#f87171", "#60a5fa", "#a855f7", "#ef4444"];

    const exportData = () => {
        const csvContent =
            "data:text/csv;charset=utf-8," +
            "ID,Platform,Text,Latitude,Longitude,Timestamp,Hazard Type,User,Verified\n" +
            reports
                .map(
                    (r) =>
                        `${r.id},${r.platform},${r.text},${r.lat},${r.lng},${r.timestamp},${r.hazard_type},${r.user_name},${r.is_verified}`
                )
                .join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "disaster_reports.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const getSeverityColor = (type) => {
        switch (type?.toLowerCase()) {
            case "cyclone":
            case "tsunami":
                return "bg-red-100 text-red-700";
            case "high waves":
            case "high_wave":
            case "oil spill":
            case "oil_spill":
                return "bg-orange-100 text-orange-700";
            case "flood":
                return "bg-blue-100 text-blue-700";
            case "coastal damage":
                return "bg-purple-100 text-purple-700";
            case "swell surge":
                return "bg-cyan-100 text-cyan-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    const getSeverityIcon = (type) => {
        switch (type?.toLowerCase()) {
            case "cyclone":
                return "🌪️";
            case "tsunami":
                return "🌊";
            case "high waves":
            case "high_wave":
                return "🌊";
            case "flood":
                return "🌧️";
            case "oil spill":
            case "oil_spill":
                return "⛽";
            case "coastal damage":
                return "🏖️";
            case "swell surge":
                return "🌊";
            default:
                return "⚠️";
        }
    };

    return (
        <div className="space-y-6">
            {/* Analyst Header */}
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6 rounded-2xl">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold mb-2">Analytics Command Center</h1>
                        <p className="text-purple-100">
                            Advanced data analysis and predictive insights for disaster management
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={exportData}
                            className="btn bg-white text-purple-600 hover:bg-gray-100 flex items-center gap-2"
                        >
                            <Download className="w-4 h-4" />
                            Export CSV
                        </button>
                        <button className="btn bg-purple-500 text-white hover:bg-purple-700 flex items-center gap-2">
                            <RefreshCw className="w-4 h-4" />
                            Refresh
                        </button>
                    </div>
                </div>
            </div>
            {error && <div className="card border-red-200 bg-red-50 text-red-700">{error}</div>}

            {/* Key Performance Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="card p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">{performanceMetrics.totalReports}</div>
                    <div className="text-sm text-gray-600">Total Reports</div>
                </div>
                <div className="card p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">{performanceMetrics.verificationRate}%</div>
                    <div className="text-sm text-gray-600">Verification Rate</div>
                </div>
                <div className="card p-4 text-center">
                    <div className="text-2xl font-bold text-orange-600">{performanceMetrics.avgVerificationTime}h</div>
                    <div className="text-sm text-gray-600">Avg Response Time</div>
                </div>
                <div className="card p-4 text-center">
                    <div className="text-2xl font-bold text-purple-600">{performanceMetrics.reportVolume}</div>
                    <div className="text-sm text-gray-600">Daily Volume</div>
                </div>
            </div>

            {/* Main Analytics Grid */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Interactive Map */}
                <div className="lg:col-span-1">
                    <MapPlaceholder reports={reports} showHeatmap={true} showMarkers={true} />
                </div>

                {/* Social Media Trends */}
                <div className="lg:col-span-1">
                    <div className="card p-6">
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <TrendingUp className="w-6 h-6" />
                            Social Media Trends
                        </h2>
                        {/* Trending Keywords */}
                        <div className="mb-6">
                            <h3 className="font-medium mb-3">Top Trending Keywords</h3>
                            <div className="space-y-2">
                                {keywordData.map((keyword, index) => (
                                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                        <span className="font-medium">#{keyword.word}</span>
                                        <span className="text-sm text-gray-600">{keyword.count} mentions</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Sentiment Distribution */}
                        <div>
                            <h3 className="font-medium mb-3">Sentiment Analysis</h3>
                            <div className="h-48">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={sentimentData} dataKey="count" nameKey="sentiment" cx="50%" cy="50%" outerRadius={60} fill="#8884d8" label>
                                            {sentimentData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Historical Analysis */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Reports Over Time */}
                <div className="card p-6">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <BarChart3 className="w-6 h-6" />
                        Reports Over Time
                    </h2>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trendData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip />
                                <Area type="monotone" dataKey="count" stroke="#2563eb" fill="#2563eb" fillOpacity={0.3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Top Hazard Locations */}
                <div className="card p-6">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <Map className="w-6 h-6" />
                        Top Hazard Locations
                    </h2>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={locationData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="location" angle={-45} textAnchor="end" height={80} />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" fill="#10b981" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Predictive Analytics */}
            <div className="card p-6 mt-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-purple-600" />
                    Pending Verification Queue
                </h2>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3 text-left">ID</th>
                                <th className="p-3 text-left">Hazard</th>
                                <th className="p-3 text-left">Location</th>
                                <th className="p-3 text-left">Status</th>
                                <th className="p-3 text-center">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {reports
                                .filter((r) => r.is_verified === "False")
                                .map((r) => (
                                    <tr key={r.id} className="border-b hover:bg-gray-50">

                                        <td className="p-3 font-semibold">
                                            #{r.id}
                                        </td>

                                        <td className="p-3">
                                            <div className="font-medium">
                                                {r.hazard_type?.replace("_", " ").toUpperCase()}
                                            </div>

                                            <div className="text-xs text-gray-500 mt-1">
                                                {r.text || r.description}
                                            </div>
                                        </td>

                                        <td className="p-3">
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-4 h-4 text-red-500" />
                                                <span className="text-sm">
                                                    {r.location_name || `${r.lat}, ${r.lng}`}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="p-3">
                                            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-medium">
                                                Pending
                                            </span>
                                        </td>

                                        <td className="p-3">
                                            <div className="flex justify-center gap-2">

                                                <button
                                                    onClick={() => {
                                                        setSelectedReport(r);
                                                        setSelectedSeverity("");
                                                    }}
                                                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg"
                                                >
                                                    <CheckCircle className="w-4 h-4" />
                                                </button>

                                                <button
                                                    onClick={() => setStatus(r.id, "rejected")}
                                                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg"
                                                >
                                                    <XCircle className="w-4 h-4" />
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))}
                        </tbody>
                    </table>

                    {reports.filter((r) => r.is_verified === "False").length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            No pending reports 🎉
                        </div>
                    )}
                </div>
            </div>
            {selectedReport && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-[420px]">

                        <h2 className="text-2xl font-bold mb-5">
                            Verify Report
                        </h2>

                        <p className="mb-3">
                            <strong>Hazard:</strong>{" "}
                            {selectedReport.hazard_type}
                        </p>

                        <p className="mb-5">
                            <strong>Location:</strong>{" "}
                            {selectedReport.location_name ||
                                `${selectedReport.lat}, ${selectedReport.lng}`}
                        </p>

                        <label className="block font-semibold mb-2">
                            Select Severity
                        </label>

                        <select
                            value={selectedSeverity}
                            onChange={(e) => setSelectedSeverity(e.target.value)}
                            className="w-full border rounded-lg p-2 mb-6"
                        >
                            <option value="">Choose Severity</option>
                            <option value="Low">🟢 Low</option>
                            <option value="Medium">🟡 Medium</option>
                            <option value="High">🔴 High</option>
                        </select>

                        <div className="flex justify-end gap-3">

                            <button
                                onClick={() => setSelectedReport(null)}
                                className="px-4 py-2 bg-gray-300 rounded-lg"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={() => {
                                    if (!selectedSeverity) {
                                        alert("Please select a severity.");
                                        return;
                                    }

                                    setStatus(
                                        selectedReport.id,
                                        "verified",
                                        selectedSeverity
                                    );

                                    setSelectedReport(null);
                                }}
                                className="px-5 py-2 bg-green-600 text-white rounded-lg"
                            >
                                Verify
                            </button>

                        </div>

                    </div>
                </div>
            )}
        </div>
    );
}
