import { useState } from 'react'
import BottomNav from '../components/BottomNav'
import '../components/AppLayout.css'
import { getStoredContacts, getUser } from '../services/api'

// ─── Moteur de suggestions IA (local, basé sur les données utilisateur) ──────
function generateSuggestions(contacts, userName) {
  const suggestions = []
  const now = new Date()
  const firstName = userName?.split(' ')[0] || 'vous'

  if (contacts.length === 0) {
    return [{
      id: 'onboarding',
      type: 'tip',
      icon: '🚀',
      iconBg: '#fff0ec',
      title: 'Commencez par ajouter des contacts',
      message: `Bonjour ${firstName} ! Pour recevoir des suggestions personnalisées, ajoutez vos proches depuis l'onglet Contacts. L'IA analysera ensuite vos habitudes pour vous proposer des conseils adaptés.`,
      action: null,
    }]
  }

  // Suggestion anniversaires proches
  contacts.forEach(c => {
    if (!c.birthday) return
    const bday = new Date(c.birthday)
    const thisYear = new Date(bday.getFullYear() !== now.getFullYear()
      ? `${now.getFullYear()}-${String(bday.getMonth() + 1).padStart(2, '0')}-${String(bday.getDate()).padStart(2, '0')}`
      : c.birthday)
    const daysUntil = Math.ceil((thisYear - now) / (1000 * 60 * 60 * 24))

    if (daysUntil >= 0 && daysUntil <= 14) {
      suggestions.push({
        id: `bday-${c.id}`,
        type: 'birthday',
        icon: '🎂',
        iconBg: '#fff0ec',
        title: `Anniversaire de ${c.name} dans ${daysUntil === 0 ? "aujourd'hui !" : `${daysUntil}j`}`,
        message: daysUntil === 0
          ? `C'est aujourd'hui l'anniversaire de ${c.name} ! Envoyez-lui un message dès maintenant pour lui souhaiter.`
          : `Dans ${daysUntil} jour${daysUntil > 1 ? 's' : ''}, c'est l'anniversaire de ${c.name}. Pensez à préparer un message ou un appel.`,
        action: c.telephone ? `sms:${c.telephone}` : (c.email ? `mailto:${c.email}` : null),
        actionLabel: c.telephone ? '💬 Envoyer un SMS' : (c.email ? '✉️ Envoyer un email' : null),
        priority: 'high',
      })
    }
  })

  // Suggestions de contact selon fréquence
  const freqToDays = {
    'Chaque semaine': 7,
    'Toutes les 2 semaines': 14,
    'Chaque mois': 30,
    'Chaque trimestre': 90,
  }

  contacts.forEach(c => {
    const maxDays = freqToDays[c.freq] || 7
    const lastDays = c.lastContact ?? 0
    if (lastDays >= maxDays) {
      suggestions.push({
        id: `overdue-${c.id}`,
        type: 'reminder',
        icon: '⏰',
        iconBg: '#fff5e6',
        title: `Recontacter ${c.name}`,
        message: `Vous n'avez pas contacté ${c.name} depuis ${lastDays} jour${lastDays > 1 ? 's' : ''}. Votre objectif est de le/la contacter ${c.freq.toLowerCase()}. Un simple message peut faire toute la différence !`,
        action: c.telephone ? `sms:${c.telephone}` : (c.email ? `mailto:${c.email}` : null),
        actionLabel: c.telephone ? '💬 Envoyer un SMS' : (c.email ? '✉️ Envoyer un email' : null),
        priority: lastDays >= maxDays * 2 ? 'high' : 'medium',
      })
    }
  })

  // Suggestion générale de bien-être social
  if (contacts.length >= 3) {
    suggestions.push({
      id: 'wellbeing',
      type: 'tip',
      icon: '💡',
      iconBg: '#f0fdf4',
      title: 'Conseil relationnel du jour',
      message: getRandomTip(firstName),
      action: null,
    })
  }

  // Suggestion si peu de contacts avec téléphone
  const withPhone = contacts.filter(c => c.telephone).length
  if (contacts.length > 0 && withPhone < contacts.length) {
    suggestions.push({
      id: 'add-phones',
      type: 'tip',
      icon: '📞',
      iconBg: '#eff6ff',
      title: 'Complétez vos contacts',
      message: `${contacts.length - withPhone} contact${contacts.length - withPhone > 1 ? 's' : ''} n'ont pas de numéro de téléphone. Ajoutez leurs coordonnées pour pouvoir les appeler ou leur envoyer un SMS directement depuis l'app.`,
      action: null,
    })
  }

  return suggestions.sort((a, b) => {
    const order = { high: 0, medium: 1, undefined: 2 }
    return (order[a.priority] ?? 2) - (order[b.priority] ?? 2)
  })
}

const TIPS = [
  (name) => `Les relations se maintiennent avec de petites attentions régulières, ${name}. Un message de 3 mots peut illuminer la journée de quelqu'un.`,
  (name) => `La qualité prime sur la quantité. Mieux vaut quelques vrais liens solides que de nombreuses connaissances superficielles.`,
  (name) => `Essayez d'appeler plutôt que d'envoyer un message de temps en temps, ${name}. La voix crée un lien plus fort.`,
  (name) => `Partagez une photo souvenir avec un proche aujourd'hui, ${name}. C'est une façon simple de montrer que vous pensez à lui/elle.`,
  (name) => `Demandez des nouvelles d'un proche que vous n'avez pas vu depuis longtemps. Cela prendra 2 minutes et marquera sa journée.`,
]

function getRandomTip(name) {
  return TIPS[Math.floor(Math.random() * TIPS.length)](name)
}

const priorityColors = {
  high: { bg: '#fff0ec', dot: '#ff8174', label: 'Urgent' },
  medium: { bg: '#fff8ec', dot: '#f59e0b', label: 'Bientôt' },
}

export default function AISuggestionsPage() {
  const user = getUser()
  const contacts = getStoredContacts()
  const suggestions = generateSuggestions(contacts, user?.name)

  const [dismissed, setDismissed] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'ai',
      text: `Bonjour ${user?.name?.split(' ')[0] || ''} 👋 Je suis votre assistant relationnel. Je peux vous aider à améliorer vos liens avec vos proches. Posez-moi une question !`,
    }
  ])

  const visibleSuggestions = suggestions.filter(s => !dismissed.includes(s.id))

  const handleChatSend = (e) => {
    e.preventDefault()
    if (!chatInput.trim()) return

    const question = chatInput.trim()
    setChatMessages(prev => [...prev, { role: 'user', text: question }])
    setChatInput('')
    setIsTyping(true)

    // Simulation d'une réponse IA basée sur les contacts
    setTimeout(() => {
      const reply = generateAIReply(question, contacts, user?.name)
      setChatMessages(prev => [...prev, { role: 'ai', text: reply }])
      setIsTyping(false)
    }, 1200)
  }

  return (
    <div className="app-page">
      <div className="app-page-inner">
        {/* Header */}
        <div className="page-header">
          <div>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>Assistant IA</p>
            <h1 className="page-header-title">Suggestions ✨</h1>
          </div>
          <div style={{
            width: 38, height: 38, borderRadius: 12,
            background: 'linear-gradient(135deg, #ff8174, #f59e0b)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18,
          }}>
            🤖
          </div>
        </div>

        <div className="page-content">
          {/* Suggestions cards */}
          {visibleSuggestions.length === 0 ? (
            <div className="card" style={{ padding: '32px 20px', textAlign: 'center' }}>
              <span style={{ fontSize: 48 }}>🎉</span>
              <p style={{ margin: '12px 0 4px', fontWeight: 700, fontSize: 16, color: 'var(--text)' }}>
                Tout est à jour !
              </p>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                Vous êtes un excellent proche. Revenez demain pour de nouvelles suggestions.
              </p>
            </div>
          ) : (
            <section>
              <div className="section-header">
                <h2 className="section-title">Suggestions du jour 📋</h2>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {visibleSuggestions.length} suggestion{visibleSuggestions.length > 1 ? 's' : ''}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {visibleSuggestions.map(s => (
                  <div key={s.id} className="card" style={{
                    padding: '16px',
                    borderLeft: s.priority ? `3px solid ${priorityColors[s.priority]?.dot}` : '3px solid var(--border)',
                  }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 12,
                        background: s.iconBg, display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        fontSize: 20, flexShrink: 0,
                      }}>
                        {s.icon}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                          <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>{s.title}</span>
                          {s.priority && (
                            <span style={{
                              fontSize: 10, fontWeight: 700, padding: '2px 7px',
                              borderRadius: 20, background: priorityColors[s.priority]?.bg,
                              color: priorityColors[s.priority]?.dot, flexShrink: 0,
                            }}>
                              {priorityColors[s.priority]?.label}
                            </span>
                          )}
                        </div>
                        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                          {s.message}
                        </p>
                        {s.action && s.actionLabel && (
                          <a
                            href={s.action}
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: 4,
                              marginTop: 10, padding: '7px 14px', borderRadius: 10,
                              background: 'var(--primary)', color: '#fff',
                              fontWeight: 600, fontSize: 12.5, textDecoration: 'none',
                            }}
                          >
                            {s.actionLabel}
                          </a>
                        )}
                      </div>
                      <button
                        onClick={() => setDismissed(d => [...d, s.id])}
                        style={{
                          background: 'none', border: 'none', cursor: 'pointer',
                          color: 'var(--placeholder)', fontSize: 16, padding: 0,
                          lineHeight: 1, flexShrink: 0,
                        }}
                        title="Ignorer"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* IA Chat */}
          <section>
            <div className="section-header">
              <h2 className="section-title">Assistant IA 🤖</h2>
            </div>
            <div className="card" style={{ overflow: 'visible' }}>
              {/* Messages */}
              <div style={{
                maxHeight: 300, overflowY: 'auto',
                padding: '12px 16px',
                display: 'flex', flexDirection: 'column', gap: 10,
              }}>
                {chatMessages.map((msg, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  }}>
                    <div style={{
                      maxWidth: '82%', padding: '9px 13px', borderRadius: 14,
                      background: msg.role === 'user'
                        ? 'var(--primary)'
                        : 'var(--primary-soft-bg)',
                      color: msg.role === 'user' ? '#fff' : 'var(--text)',
                      fontSize: 13.5, lineHeight: 1.5,
                      borderBottomRightRadius: msg.role === 'user' ? 4 : 14,
                      borderBottomLeftRadius: msg.role === 'ai' ? 4 : 14,
                    }}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <div style={{
                      padding: '9px 13px', borderRadius: 14, borderBottomLeftRadius: 4,
                      background: 'var(--primary-soft-bg)', fontSize: 18,
                    }}>
                      <span style={{ animation: 'pulse 1s infinite' }}>💭</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <form onSubmit={handleChatSend} style={{
                display: 'flex', gap: 8, padding: '12px 12px',
                borderTop: '1px solid var(--border)',
              }}>
                <input
                  type="text"
                  placeholder="Posez une question à l'IA…"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  style={{
                    flex: 1, padding: '9px 12px', borderRadius: 10,
                    border: '1px solid var(--border)', outline: 'none',
                    fontSize: 13.5, background: 'var(--input-bg)', color: 'var(--text)',
                  }}
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isTyping}
                  style={{
                    width: 38, height: 38, borderRadius: 10, border: 'none',
                    background: chatInput.trim() ? 'var(--primary)' : 'var(--border)',
                    color: '#fff', cursor: 'pointer', fontSize: 16,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'background 0.2s',
                  }}
                >
                  ➤
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
      <BottomNav />
    </div>
  )
}

// ─── Réponses IA simulées (intelligentes selon contexte) ─────────────────────
function generateAIReply(question, contacts, userName) {
  const q = question.toLowerCase()
  const name = userName?.split(' ')[0] || 'vous'
  const count = contacts.length

  if (q.includes('bonjour') || q.includes('salut') || q.includes('hello')) {
    return `Bonjour ${name} ! 😊 Je suis votre assistant relationnel. Vous avez ${count} contact${count > 1 ? 's' : ''} enregistré${count > 1 ? 's' : ''}. Comment puis-je vous aider aujourd'hui ?`
  }

  if (q.includes('combien') && (q.includes('contact') || q.includes('ami'))) {
    return count === 0
      ? `Vous n'avez encore aucun contact enregistré, ${name}. Ajoutez vos proches depuis l'onglet Contacts !`
      : `Vous avez ${count} contact${count > 1 ? 's' : ''} enregistré${count > 1 ? 's' : ''}, ${name}. ${count < 5 ? 'Pensez à en ajouter d\'autres !' : 'C\'est un bon réseau à entretenir !'}`
  }

  if (q.includes('anniversaire')) {
    const withBday = contacts.filter(c => c.birthday)
    if (withBday.length === 0) return `Aucun de vos contacts n'a de date d'anniversaire enregistrée. Éditez vos contacts pour ajouter leurs anniversaires et recevoir des rappels !`
    return `Vous avez ${withBday.length} contact${withBday.length > 1 ? 's' : ''} avec un anniversaire enregistré : ${withBday.map(c => c.name).join(', ')}. Je vous enverrai des rappels !`
  }

  if (q.includes('conseil') || q.includes('aide') || q.includes('comment')) {
    const tips = [
      `Un bon conseil ${name} : envoyez un message vocal à un proche une fois par semaine. C'est plus personnel qu'un SMS et ne prend que 30 secondes !`,
      `Essayez la règle 5-5-5 : 5 minutes par semaine à chacun de vos 5 contacts prioritaires. Ça suffit pour maintenir des liens solides.`,
      `Partagez un souvenir commun avec un proche aujourd'hui. Une vieille photo ou une anecdote suffit à raviver une relation.`,
      `La régularité bat l'intensité. Un message simple toutes les 2 semaines vaut mieux qu'un long appel tous les 6 mois.`,
    ]
    return tips[Math.floor(Math.random() * tips.length)]
  }

  if (q.includes('appeler') || q.includes('appel') || q.includes('téléphone')) {
    const withPhone = contacts.filter(c => c.telephone)
    if (withPhone.length === 0) return `Aucun de vos contacts n'a de numéro de téléphone. Ajoutez leurs numéros dans Contacts pour pouvoir les appeler directement !`
    return `Vous pouvez appeler ${withPhone.map(c => c.name).join(', ')} directement depuis l'app. Cliquez sur un contact dans la liste pour voir les options d'appel.`
  }

  if (q.includes('sms') || q.includes('message') || q.includes('texto')) {
    const withPhone = contacts.filter(c => c.telephone)
    if (withPhone.length === 0) return `Ajoutez des numéros de téléphone à vos contacts pour pouvoir envoyer des SMS depuis l'app.`
    return `Cliquez sur un contact puis sur 💬 SMS pour ouvrir votre application de messagerie avec le numéro pré-rempli. Rapide et pratique !`
  }

  if (q.includes('merci') || q.includes('super') || q.includes('parfait')) {
    return `Avec plaisir ${name} ! N'oubliez pas : même 5 minutes d'attention envers vos proches peut changer leur journée 💛`
  }

  // Réponse générique intelligente
  const generic = [
    `Bonne question ${name} ! Je vous conseille de consulter la section Contacts pour voir l'état de vos relations et identifier qui contacter en priorité.`,
    `Pour mieux vous aider, pourriez-vous préciser votre question ? Je peux vous donner des conseils sur vos contacts, les anniversaires, ou comment améliorer vos relations.`,
    `Je suis là pour vous aider à maintenir vos liens sociaux, ${name}. Vous pouvez me demander des conseils relationnels, des rappels d'anniversaires, ou comment utiliser l'app.`,
    `Intéressant ! Si vous souhaitez renforcer une relation en particulier, n'hésitez pas à me demander des conseils adaptés à votre situation.`,
  ]
  return generic[Math.floor(Math.random() * generic.length)]
}
