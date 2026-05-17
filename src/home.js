import { getUser, logout, handleAuthCallback } from '@netlify/identity'

async function init() {
  try {
    const result = await handleAuthCallback()
    if (result && (result.type === 'confirmation' || result.type === 'oauth')) {
      // Successfully confirmed or logged in via OAuth
    }
  } catch (_) { /* no callback */ }

  const user = await getUser()
  if (!user) {
    window.location.href = '/login.html'
    return
  }

  const displayName = user.user_metadata?.full_name || user.email || 'Rider'
  const firstName = displayName.split(' ')[0] || 'Rider'
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(n => n[0].toUpperCase())
    .join('')

  document.getElementById('user-name').textContent = displayName
  document.getElementById('user-avatar').textContent = initials
  document.getElementById('welcome-name').textContent = firstName
  document.getElementById('page-loader').classList.add('hidden')

  document.getElementById('logout-btn').addEventListener('click', async () => {
    await logout()
    window.location.href = '/'
  })
}

init()
