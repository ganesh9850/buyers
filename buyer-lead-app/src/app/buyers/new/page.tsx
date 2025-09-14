'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../../../../lib/auth/auth'

export default function CreateBuyer() {
  const { token } = useAuth()
  const router = useRouter()

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: 'Chandigarh',
    propertyType: 'Apartment',
    bhk: 'One',
    purpose: 'Buy',
    budgetMin: '',
    budgetMax: '',
    timeline: 'ZeroToThreeM',
    source: 'Website',
    notes: '',
    tags: '',
  })

  const [error, setError] = useState('')

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const body = {
      ...formData,
      budgetMin: formData.budgetMin ? parseInt(formData.budgetMin) : undefined,
      budgetMax: formData.budgetMax ? parseInt(formData.budgetMax) : undefined,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
    }

    const res = await fetch('/api/buyers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    })

    if (res.ok) {
      router.push('/buyers')
    } else {
      const data = await res.json()
      setError(data.error || 'Failed to create buyer')
    }
  }

  return (
    <main>
      <h1>Create Buyer Lead</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Full Name:
          <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required minLength={2} maxLength={80} />
        </label>
        <label>
          Email (optional):
          <input type="email" name="email" value={formData.email} onChange={handleChange} />
        </label>
        <label>
          Phone:
          <input type="text" name="phone" value={formData.phone} onChange={handleChange} required pattern="\d{10,15}" />
        </label>
        <label>
          City:
          <select name="city" value={formData.city} onChange={handleChange}>
            <option>Chandigarh</option>
            <option>Mohali</option>
            <option>Zirakpur</option>
            <option>Panchkula</option>
            <option>Other</option>
          </select>
        </label>
        <label>
          Property Type:
          <select name="propertyType" value={formData.propertyType} onChange={handleChange}>
            <option>Apartment</option>
            <option>Villa</option>
            <option>Plot</option>
            <option>Office</option>
            <option>Retail</option>
          </select>
        </label>
        {(formData.propertyType === 'Apartment' || formData.propertyType === 'Villa') && (
          <label>
            BHK:
            <select name="bhk" value={formData.bhk} onChange={handleChange}>
              <option>One</option>
              <option>Two</option>
              <option>Three</option>
              <option>Four</option>
              <option>Studio</option>
            </select>
          </label>
        )}
        <label>
          Purpose:
          <select name="purpose" value={formData.purpose} onChange={handleChange}>
            <option>Buy</option>
            <option>Rent</option>
          </select>
        </label>
        <label>
          Budget Min (INR):
          <input type="number" name="budgetMin" value={formData.budgetMin} onChange={handleChange} min={0} />
        </label>
        <label>
          Budget Max (INR):
          <input type="number" name="budgetMax" value={formData.budgetMax} onChange={handleChange} min={0} />
        </label>
        <label>
          Timeline:
          <select name="timeline" value={formData.timeline} onChange={handleChange}>
            <option value="ZeroToThreeM">0-3 months</option>
            <option value="ThreeToSixM">3-6 months</option>
            <option value="GreaterThanSixM">&gt;6 months</option>
            <option value="Exploring">Exploring</option>
          </select>
        </label>
        <label>
          Source:
          <select name="source" value={formData.source} onChange={handleChange}>
            <option>Website</option>
            <option>Referral</option>
            <option>WalkIn</option>
            <option>Call</option>
            <option>Other</option>
          </select>
        </label>
        <label>
          Notes:
          <textarea name="notes" value={formData.notes} onChange={handleChange} maxLength={1000}></textarea>
        </label>
        <label>
          Tags (comma separated):
          <input type="text" name="tags" value={formData.tags} onChange={handleChange} />
        </label>

        <button type="submit">Create Lead</button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </main>
  )
}
