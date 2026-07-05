import { Routes, Route } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ReportForm from './pages/ReportForm.jsx'
import Dashboard from './pages/Dashboard.jsx'
import MapDemo from "./pages/MapDemo";
import ProtectedRoute from './components/ProtectedRoute.jsx'


export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto p-4 space-y-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/report" element={<ProtectedRoute role={['citizen', 'officer']}><ReportForm /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/mapdemo" element={<MapDemo />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
