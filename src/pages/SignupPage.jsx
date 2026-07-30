import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import PasswordField from '../components/PasswordField'
import '../components/Screen.css'
import '../components/FormControls.css'

function SignupPage() {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }
    if (!accepted) {
      setError("Veuillez accepter les conditions d'utilisation.")
      return
    }

    setLoading(true)
    try {
      const res = await fetch('http://localhost:8080/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom: `${firstName} ${lastName}`.trim(),
          email,
          motDePasse: password,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.message || 'Erreur lors de la création du compte.')
      }

      navigate('/login')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="screen">
      <div className="screen-inner">
        <div className="screen-header">
          <Logo size={56} />
        </div>

        <form className="screen-body" style={{ justifyContent: 'flex-start' }} onSubmit={handleSubmit}>
          <div style={{ textAlign: 'left' }}>
            <h1 className="screen-title">Créer un compte</h1>
            <p className="screen-subtitle">Rejoignez Keep in Touch dès aujourd'hui.</p>
          </div>

          <div className="form-stack">
            <div className="form-row">
              <div className="field">
                <label className="field-label" htmlFor="firstName">
                  Prénom
                </label>
                <div className="field-input-wrap">
                  <input
                    id="firstName"
                    className="field-input"
                    style={{ paddingRight: 14 }}
                    placeholder="David"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="lastName">
                  Nom
                </label>
                <div className="field-input-wrap">
                  <input
                    id="lastName"
                    className="field-input"
                    style={{ paddingRight: 14 }}
                    placeholder="Cho"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="email">
                Adresse e-mail
              </label>
              <div className="field-input-wrap">
                <input
                  id="email"
                  type="email"
                  className="field-input"
                  style={{ paddingRight: 14 }}
                  placeholder="david.cho@stripe.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <PasswordField
              id="password"
              label="Mot de passe"
              placeholder="········"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <PasswordField
              id="confirmPassword"
              label="Confirmer le mot de passe"
              placeholder="········"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <div className="checkbox-row">
              <input
                type="checkbox"
                id="terms"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
              />
              <label htmlFor="terms">J'accepte les conditions d'utilisation</label>
            </div>
          </div>

          <div className="screen-footer" style={{ marginTop: 8 }}>
            {error && (
              <p style={{ color: '#e53e3e', fontSize: 14, marginBottom: 8, textAlign: 'center' }}>
                {error}
              </p>
            )}
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Création en cours…' : 'Créer mon compte'}
            </button>
            <p className="screen-footer-text">
              Déjà un compte ?{' '}
              <Link to="/login" className="link">
                Se connecter
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SignupPage
