import { useState } from 'react'
import BottomNav from '../components/BottomNav'
import '../components/AppLayout.css'

/* ---- Mock data ---- */
const NOTIFS = [
  {
    id: 1, unread: true,
    icon: '🎂', iconBg: '#fff0ec',
    title: "Anniversaire d'Anna Lopez",
    desc: "L'anniversaire d'Anna Lopez est dans 2 jours. Envoyez un message dès maintenant !",
    time: "Il y a 10 min",
  },
  {
    id: 2, unread: true,
    icon: '⏰', iconBg: '#fff5e6',
    title: "Temps de recontacter David Cho",
    desc: "Vous n'avez pas parlé à David Cho depuis 24 jours. Donnez de vos nouvelles !",
    time: "Il y a 1 h",
  },
  {
    id: 3, unread: true,
    icon: '💬', iconBg: '#ecfdf5',
    title: "Rappel : Sarah Jenkins",
    desc: "Sarah Jenkins attend peut-être de vos nouvelles. Pourquoi ne pas envoyer un message ?",
    time: "Il y a 3 h",
  },
  {
    id: 4, unread: false,
    icon: '🔔', iconBg: '#f0e8f3',
    title: "Résumé hebdomadaire",
    desc: "Cette semaine : 3 contacts à recontacter, 1 anniversaire à venir.",
    time: "Hier",
  },
  {
    id: 5, unread: false,
    icon: '✅', iconBg: '#e8f3ec',
    title: "Contact mis à jour",
    desc: "Vous avez marqué Marcus Vance comme contacté. Bon travail !",
    time: "Il y a 2 j",
  },
  {
    id: 6, unread: false,
    icon: '🎂', iconBg: '#fff0ec',
    title: "Anniversaire passé — Thomas Lefebvre",
    desc: "L'anniversaire de Thomas était hier. Il n'est pas trop tard pour lui écrire.",
    time: "Il y a 3 j",
  },
]

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState(NOTIFS)
  const unreadCount = notifs.filter(n => n.unread).length

  function markAllRead() {
    setNotifs(n => n.map(x => ({ ...x, unread: false })))
  }

  function markRead(id) {
    setNotifs(n => n.map(x => x.id === id ? { ...x, unread: false } : x))
  }

  return (
    <div className="app-page">
      <div className="app-page-inner">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-header-title">Alertes</h1>
            {unreadCount > 0 && (
              <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
                {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
              </p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              id="mark-all-read-btn"
              onClick={markAllRead}
              style={{
                background: 'none', border: 'none', fontSize: 13,
                color: 'var(--primary)', fontWeight: 600, cursor: 'pointer',
              }}
            >
              Tout marquer lu
            </button>
          )}
        </div>

        <div className="page-content" style={{ gap: 12 }}>
          {/* Unread section */}
          {notifs.some(n => n.unread) && (
            <section>
              <div className="section-header">
                <h2 className="section-title">Nouvelles</h2>
              </div>
              <div className="card">
                {notifs.filter(n => n.unread).map((n, i, arr) => (
                  <div
                    key={n.id}
                    id={`notif-${n.id}`}
                    className="notif-item unread"
                    style={{ borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}
                    onClick={() => markRead(n.id)}
                  >
                    <div className="notif-icon" style={{ background: n.iconBg }}>{n.icon}</div>
                    <div className="notif-body">
                      <div className="notif-title">{n.title}</div>
                      <div className="notif-desc">{n.desc}</div>
                      <div className="notif-time">{n.time}</div>
                    </div>
                    <div style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: 'var(--primary)', flexShrink: 0, marginTop: 4,
                    }} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Read section */}
          {notifs.some(n => !n.unread) && (
            <section>
              <div className="section-header">
                <h2 className="section-title">Précédentes</h2>
              </div>
              <div className="card">
                {notifs.filter(n => !n.unread).map((n, i, arr) => (
                  <div
                    key={n.id}
                    id={`notif-read-${n.id}`}
                    className="notif-item"
                    style={{ borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}
                  >
                    <div className="notif-icon" style={{ background: n.iconBg, opacity: 0.7 }}>{n.icon}</div>
                    <div className="notif-body">
                      <div className="notif-title" style={{ color: 'var(--text-secondary)' }}>{n.title}</div>
                      <div className="notif-desc">{n.desc}</div>
                      <div className="notif-time">{n.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {unreadCount === 0 && notifs.every(n => !n.unread) && notifs.length === 0 && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, paddingTop: 60 }}>
              <span style={{ fontSize: 48 }}>🔔</span>
              <p style={{ margin: 0, fontSize: 15, color: 'var(--text-secondary)', textAlign: 'center' }}>Aucune notification pour le moment</p>
            </div>
          )}
        </div>
      </div>
      <BottomNav notifCount={unreadCount} />
    </div>
  )
}
