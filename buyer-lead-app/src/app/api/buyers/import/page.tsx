'use client'

import { useState } from 'react'
import { useAuth } from '../../../../../lib/auth/auth'

export default function ImportPage() {
  const { token } = useAuth()
  const [file, setFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<{ row: number; error: string }[]>([])
  const [message, setMessage] = useState('')

  async function handleImport(e: React.FormEvent) {
    e.preventDefault()
    setErrors([])
    setMessage('')

    if (!file) {
      setMessage('Select a CSV file')
      return
    }

    const text = await file.text()

    const res = await fetch('/api/buyers/import', {
      method: 'POST',
      headers: {
        'Content-Type': 'text/csv',
        Authorization: `Bearer ${token}`,
      },
      body: text,
    })

    const data = await res.json()

    if (res.ok) {
      setMessage(`Successfully imported ${data.inserted} rows.`)
    } else {
      setErrors(data.errors || [{ row: 0, error: data.error || 'Unknown error' }])
    }
  }

  return (
    <main>
      <h1>Import Buyer Leads CSV</h1>
      <form onSubmit={handleImport}>
        <input
          type="file"
          accept=".csv"
          onChange={e => setFile(e.target.files ? e.target.files[0] : null)}
        />
        <button type="submit">Import</button>
      </form>

      {message && <p style={{ color: 'green' }}>{message}</p>}

      {errors.length > 0 && (
        <table border={1} cellPadding={5}>
          <thead>
            <tr>
              <th>Row</th>
              <th>Error</th>
            </tr>
          </thead>
          <tbody>
            {errors.map((error, i) => (
              <tr key={i}>
                <td>{error.row}</td>
                <td>{error.error}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
