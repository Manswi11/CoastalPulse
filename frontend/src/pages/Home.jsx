import { useEffect, useState } from 'react'
import { listPublicReports } from '../api/reports'
import WeatherTrend from '../components/WeatherTrend'
import MapPlaceholder from '../components/MapPlaceholder'
import LiveAlerts from '../components/LiveAlerts'
import QuickStats from '../components/QuickStats'
import TrendingHazards from '../components/TrendingHazards'
import CommunityHighlights from '../components/CommunityHighlights'
import EmergencyResources from '../components/EmergencyResources'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

export default function Home() {
  const [reports, setReports] = useState([])

  useEffect(() => {
    listPublicReports({ limit: 20 }).then(setReports).catch(() => {})
  }, [])

  
  const mockTimeline = [
    { time: "10:45 pm", event: "Flood warning issued for Chennai" },
    { time: "09:30 pm", event: "Tsunami alert downgraded in Andaman" },
    { time: "08:00 pm", event: "High tides reported in Mumbai" },
  ]

  const tips = [
    "Stay away from beaches during high tide alerts.",
    "Keep an emergency kit ready with water, flashlight, and radio.",
    "Know your nearest evacuation route.",
  ]

  const mockTrendData = [
    { day: "Mon", reports: 5 },
    { day: "Tue", reports: 9 },
    { day: "Wed", reports: 2 },
    { day: "Thu", reports: 6 },
    { day: "Fri", reports: 3 },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="md:col-span-2 space-y-4">

        <LiveAlerts reports={reports} />

        <div className="card">
          <h1 className="text-2xl font-bold text-ocean-800">
            Welcome to Coastal Pulse
          </h1>
          <p className="text-sm text-gray-600">
            Report unusual tides, flooding, coastal damage, tsunami, swell surges, 
            and high waves. Help disaster managers with real-time insights.
          </p>
        </div>

        <QuickStats reports={reports} />
        <MapPlaceholder reports={reports} />
        <CommunityHighlights reports={reports} />

        {/*  Disaster Timeline */}
        <div className="card">
          <h2 className="text-xl font-bold">Disaster Timeline</h2>
          <ul className="text-sm text-gray-700">
            {mockTimeline.map((e, i) => (
              <li key={i} className="py-1 border-b last:border-0">
                <span className="font-semibold">{e.time}</span> – {e.event}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="space-y-4">

        <WeatherTrend />

        {/* Report Trends */}
        <div className="card">
          <h2 className="text-lg font-bold">Report Trends</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={mockTrendData}>
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="reports" stroke="#2563eb" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <TrendingHazards reports={reports} />
        <EmergencyResources />

        {/* Preparedness Tips */}
        <div className="card bg-blue-50">
          <h2 className="text-lg font-semibold">Preparedness Tips</h2>
          <ul className="list-disc list-inside text-sm text-gray-700">
            {tips.map((tip, i) => <li key={i}>{tip}</li>)}
          </ul>
        </div>
      </div>
    </div>
  )
}
