export default function CommunityHighlights({ reports = [] }) {
  if (!reports.length) return null

  const highlights = reports.slice(0, 5)

  return (
    <div className="card">
      <h2 className="text-lg font-semibold mb-2">🌍 Community Highlights</h2>
      <div className="space-y-2">
        {highlights.map(r => (
          <div key={r.id} className="p-2 border rounded-lg bg-gray-50">
            <p className="text-sm"><span className="font-semibold">{r.event_type}</span> reported in <span>{r.location_name || "Unknown"}</span></p>
            <p className="text-xs text-gray-600">{r.description || "No details provided"}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
