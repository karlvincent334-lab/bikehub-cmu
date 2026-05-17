import { getUser, handleAuthCallback } from '@netlify/identity'

async function init() {
  try {
    const result = await handleAuthCallback()
    if (result) {
      window.location.href = '/home.html'
      return
    }
  } catch (_) { /* no callback */ }

  const user = await getUser()
  if (user) {
    updateNavForUser(user)
  }
}

function updateNavForUser(user) {
  const loginBtn = document.getElementById('nav-login-btn')
  const signupBtn = document.getElementById('nav-signup-btn')
  if (!loginBtn || !signupBtn) return

  const name = user.user_metadata?.full_name || user.email || 'My Hub'
  loginBtn.textContent = name
  loginBtn.href = '/home.html'
  signupBtn.textContent = 'My Hub'
  signupBtn.href = '/home.html'
}

init()
