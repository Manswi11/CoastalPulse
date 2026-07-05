import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ role, children }) {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const allowedRoles = Array.isArray(role) ? role : role ? [role] : []
  if (!token || !user) return <Navigate to="/login" />
  if (allowedRoles.length && !allowedRoles.includes(user.role)) return <Navigate to="/" />
  return children
}
