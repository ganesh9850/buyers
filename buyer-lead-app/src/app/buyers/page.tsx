'use client'

import { useEffect, useState, useCallback } from 'react'
import { useAuth } from '../../../lib/auth/auth'

type Buyer = {
  id: string
  fullName: string
  phone: string
  city: string
  propertyType: string
  budgetMin?: number
  budgetMax?: number
  timeline: string
  status: string
  updatedAt: string
}

export default function BuyerList() {
  const { token } = useAuth()
  const [buyers, setBuyers] = useState<Buyer[]>([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 10
  const [loading, setLoading] = useState(false)

  const fetchBuyers = useCallback(async () => {
    setLoading(true)
    // Build query params for pagination and search
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
      search,
    })

    const res = await fetch(`/api/buyers?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    })

    if (res.ok) {
      const data = await res.json()
      setBuyers(data.buyers)
    } else {
      setBuyers([])
    }
    setLoading(false)
  }, [page, search, token])

  useEffect(() => {
    fetchBuyers()
  }, [fetchBuyers])

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSearch(e.target.value)
    setPage(1)
  }

  return (
    <main>
      <h1>Buyer Leads</h1>

      <input
        type="search"
        placeholder="Search by name, phone or email"
        value={search}
        onChange={handleSearchChange}
      />

      {loading && <p>Loading...</p>}

      <table border={1} cellPadding={5} cellSpacing={0}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Phone</th>
            <th>City</th>
            <th>Property Type</th>
            <th>Budget</th>
            <th>Timeline</th>
            <th>Status</th>
            <th>Updated At</th>
          </tr>
        </thead>
        <tbody>
          {buyers.length === 0 && !loading && (
            <tr>
              <td colSpan={8}>No buyers found.</td>
            </tr>
          )}
          {buyers.map(buyer => (
            <tr key={buyer.id}>
              <td>{buyer.fullName}</td>
              <td>{buyer.phone}</td>
              <td>{buyer.city}</td>
              <td>{buyer.propertyType}</td>
              <td>
                {buyer.budgetMin ?? '-'} - {buyer.budgetMax ?? '-'}
              </td>
              <td>{buyer.timeline}</td>
              <td>{buyer.status}</td>
              <td>{new Date(buyer.updatedAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={() => setPage(prev => Math.max(prev - 1, 1))} disabled={page === 1}>
        Previous Page
      </button>

      <button onClick={() => setPage(prev => prev + 1)}>Next Page</button>
    </main>
  )
}
