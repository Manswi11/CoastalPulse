import { useState } from 'react'
import { register } from '../api/auth'
import { useNavigate } from 'react-router-dom'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('citizen')
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  async function onSubmit(e){
    e.preventDefault()
    setError(null)
    try {
      await register({ name, email, password, role })
      navigate('/login')
    } catch (e) {
      setError('Registration failed')
    }
  }

 return (
  <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8">
    <h2 className="text-3xl font-bold text-ocean-800 mb-2">
      Register
    </h2>

    <form className="space-y-5" onSubmit={onSubmit}>
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Name
        </label>
        <input
          className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none transition duration-300 focus:border-ocean-700 focus:ring-2 focus:ring-ocean-200"
          placeholder="Name"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Email
        </label>
        <input
          className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none transition duration-300 focus:border-ocean-700 focus:ring-2 focus:ring-ocean-200"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Password
        </label>
        <input
          type="password"
          className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none transition duration-300 focus:border-ocean-700 focus:ring-2 focus:ring-ocean-200"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Role
        </label>
        <select
          className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none transition duration-300 focus:border-ocean-700 focus:ring-2 focus:ring-ocean-200"
          value={role}
          onChange={e => setRole(e.target.value)}
        >
          <option value="citizen">Citizen</option>
          <option value="officer">Officer</option>
          <option value="analyst">Analyst</option>
        </select>
      </div>

      {error && (
        <p className="text-red-600 text-sm font-medium">
          {error}
        </p>
      )}

      <button
        className="w-full bg-ocean-700 text-white font-semibold py-3 rounded-xl transition duration-300 hover:bg-ocean-800 hover:scale-[1.02] active:scale-95"
      >
        Create account
      </button>
    </form>
  </div>
)
}
