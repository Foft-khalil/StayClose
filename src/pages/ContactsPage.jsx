import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import '../components/AppLayout.css'
import { getContacts, createContact, getStoredContacts, saveStoredContacts } from '../services/api'

function Avatar({ initials, size = 40, color = '#fff0ec' }) {
  return (
    <div
      className="avatar"
      style={{ width: size, height: size, background: color, fontSize: size * 0.35 }}
    >
      <span className="avatar-initials">{initials}</span>
    </div>
  )
}

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/>
    <path d="M21 21l-4.35-4.35"/>
  </svg>
)

const PlusIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/>
    <line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)

export default function ContactsPage() {
  const navigate = useNavigate()
  const [contacts, setContacts] = useState(() => getStoredContacts())
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [newFreq, setNewFreq] = useState('Chaque semaine')
  const [newBirthday, setNewBirthday] = useState('')

  useEffect(() => {
    getContacts()
      .then(data => {
        if (data && Array.isArray(data) && data.length > 0) {
          setContacts(data)
          saveStoredContacts(data)
        }
      })
      .catch(() => {})
  }, [])

  const handleAddContact = async (e) => {
    e.preventDefault()
    if (!newName.trim()) return

    const initials = newName
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2) || 'C'

    const newContactObj = {
      id: Date.now(),
      name: newName,
      initials,
      color: '#e8f3ec',
      freq: newFreq,
      birthday: newBirthday || null,
      lastContact: 0,
      tag: 'À jour',
      tagType: 'green',
    }

    try {
      await createContact(newContactObj)
    } catch (err) {}

    const updated = [newContactObj, ...contacts]
    setContacts(updated)
    saveStoredContacts(updated)
    setNewName('')
    setNewBirthday('')
    setShowAddModal(false)
  }

  const filtered = contacts.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="app-page">
      <div className="app-page-inner">
        {/* Header */}
        <div className="page-header">
          <h1 className="page-header-title">Contacts</h1>
          <button
            onClick={() => setShowAddModal(true)}
            style={{
              width: 38, height: 38, borderRadius: 12,
              border: 'none',
              background: 'var(--primary)', display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer', color: '#fff',
            }}
            aria-label="Ajouter un contact"
          >
            <PlusIcon />
          </button>
        </div>

        <div className="page-content">
          {/* Search */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: '#fff', border: '1px solid var(--border)',
            borderRadius: 14, padding: '10px 14px',
          }}>
            <span style={{ color: 'var(--placeholder)' }}><SearchIcon /></span>
            <input
              id="contacts-search"
              type="text"
              placeholder="Rechercher un contact…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                border: 'none', outline: 'none', background: 'transparent',
                flex: 1, fontSize: 14, color: 'var(--text)',
              }}
            />
          </div>

          {/* Stats row */}
          <div style={{ display: 'flex', gap: 10 }}>
            {[
              { label: 'Total', value: contacts.length, color: '#e8ecf3' },
              { label: 'En retard', value: contacts.filter(c => c.tagType === 'red').length, color: '#fff0ec' },
              { label: 'À jour', value: contacts.filter(c => c.tagType === 'green').length, color: '#ecfdf5' },
            ].map(s => (
              <div key={s.label} className="card" style={{ flex: 1, padding: '14px 10px', textAlign: 'center', background: s.color, border: 'none' }}>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: 'var(--text)' }}>{s.value}</p>
                <p style={{ margin: '2px 0 0', fontSize: 11.5, color: 'var(--text-secondary)', fontWeight: 500 }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* List */}
          <div className="card">
            {filtered.length === 0 && (
              <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--placeholder)', fontSize: 14 }}>
                Aucun contact trouvé
              </div>
            )}
            {filtered.map((c, i) => (
              <div
                key={c.id}
                id={`contact-${c.id}`}
                style={{
                  padding: '14px 16px',
                  borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none',
                  display: 'flex', alignItems: 'center', gap: 12,
                  cursor: 'pointer',
                }}
                onClick={() => navigate(`/contacts/${c.id}`)}
              >
                <Avatar initials={c.initials} size={44} color={c.color || '#e8ecf3'} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <span style={{ fontWeight: 700, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                    <span className={`chip chip-${c.tagType || 'green'}`} style={{ flexShrink: 0 }}>{c.tag || 'À jour'}</span>
                  </div>
                  <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--text-secondary)' }}>
                    {c.freq} · il y a {c.lastContact ?? 0}j
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal d'ajout de contact */}
      {showAddModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20
        }}>
          <div style={{
            background: '#fff', borderRadius: 20, width: '100%', maxWidth: 390, padding: 24,
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 700 }}>Nouveau Contact</h3>
            <form onSubmit={handleAddContact} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Nom complet</label>
                <input
                  type="text"
                  placeholder="Ex: Thomas Dubois"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px', marginTop: 4, borderRadius: 10,
                    border: '1px solid var(--border)', outline: 'none', fontSize: 14
                  }}
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Fréquence de contact</label>
                <select
                  value={newFreq}
                  onChange={e => setNewFreq(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px', marginTop: 4, borderRadius: 10,
                    border: '1px solid var(--border)', outline: 'none', fontSize: 14, background: '#fff'
                  }}
                >
                  <option value="Chaque semaine">Chaque semaine</option>
                  <option value="Toutes les 2 semaines">Toutes les 2 semaines</option>
                  <option value="Chaque mois">Chaque mois</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Date d'anniversaire (Optionnel)</label>
                <input
                  type="date"
                  value={newBirthday}
                  onChange={e => setNewBirthday(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px', marginTop: 4, borderRadius: 10,
                    border: '1px solid var(--border)', outline: 'none', fontSize: 14
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{
                    flex: 1, padding: '10px', borderRadius: 10, border: '1px solid var(--border)',
                    background: '#fff', fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1, padding: '10px', borderRadius: 10, border: 'none',
                    background: 'var(--primary)', color: '#fff', fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  )
}
