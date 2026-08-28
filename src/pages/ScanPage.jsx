import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/client'
import logo from '../images/miraldrive.png'

export default function ScanPage() {
  const { code } = useParams()
  const [taxi, setTaxi] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [phone, setPhone] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    api
      .get(`/referrals/${code}`)
      .then((res) => setTaxi(res.data))
      .catch(() => setNotFound(true))
  }, [code])

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const res = await api.post(`/referrals/${code}`, { phone })
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.errors?.phone?.[0] ?? "Une erreur s'est produite.")
    } finally {
      setSubmitting(false)
    }
  }

  if (notFound) {
    return (
      <div className="scan-page">
        <div className="scan-card">
          <p>Ce code de parrainage n'existe pas.</p>
        </div>
      </div>
    )
  }

  if (!taxi) {
    return (
      <div className="scan-page">
        <div className="brand-loading">
          <img src={logo} alt="Miral Drive" />
          <span>Chargement...</span>
        </div>
      </div>
    )
  }

  if (result) {
    return (
      <div className="scan-page">
        <div className="scan-card">
          <img src={logo} alt="Miral Drive" />
          <h1>C'est enregistré !</h1>
          <p>{result.message}</p>
          <a className="btn-primary" href={result.app_download_url}>
            Télécharger l'application
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="scan-page">
      <form className="scan-card" onSubmit={handleSubmit}>
        <img src={logo} alt="Miral Drive" />
        <h1>Bienvenue !</h1>
        <p className="muted">
          Vous avez été parrainé par <strong>{taxi.taxi_name}</strong>. Entrez votre numéro de
          téléphone pour continuer.
        </p>
        <label>
          Numéro de téléphone
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            autoFocus
            placeholder="XX XXX XXX"
          />
        </label>
        {error && <p className="error-text">{error}</p>}
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Envoi...' : 'Continuer'}
        </button>
      </form>
    </div>
  )
}
