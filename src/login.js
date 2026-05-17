import { login, handleAuthCallback, getUser, requestPasswordRecovery, updateUser, AuthError, MissingIdentityError } from '@netlify/identity'

const errorAlert = document.getElementById('alert-error')
const successAlert = document.getElementById('alert-success')
const submitBtn = document.getElementById('submit-btn')
const loginForm = document.getElementById('login-form')

function showError(msg) {
  errorAlert.textContent = msg
  errorAlert.classList.add('show')
  successAlert.classList.remove('show')
}

function showSuccess(msg) {
  successAlert.textContent = msg
  successAlert.classList.add('show')
  errorAlert.classList.remove('show')
}

function clearAlerts() {
  errorAlert.classList.remove('show')
  successAlert.classList.remove('show')
}

function setLoading(on) {
  submitBtn.disabled = on
  submitBtn.classList.toggle('loading', on)
}

async function init() {
  try {
    const result = await handleAuthCallback()
    if (result) {
      if (result.type === 'recovery') {
        showPasswordResetUI()
        return
      }
      window.location.href = '/home.html'
      return
    }
  } catch (_) { /* no callback present */ }

  const user = await getUser()
  if (user) {
    window.location.href = '/home.html'
    return
  }

  loginForm.addEventListener('submit', handleLogin)
  document.getElementById('forgot-link').addEventListener('click', handleForgotPassword)
}

async function handleLogin(e) {
  e.preventDefault()
  clearAlerts()
  setLoading(true)

  const email = document.getElementById('email').value.trim()
  const password = document.getElementById('password').value

  try {
    await login(email, password)
    window.location.href = '/home.html'
  } catch (error) {
    if (error instanceof MissingIdentityError) {
      showError('Authentication service unavailable. Please try again later.')
    } else if (error instanceof AuthError) {
      switch (error.status) {
        case 401:
          showError('Invalid email or password.')
          break
        case 403:
          showError('Account not confirmed. Please check your email inbox.')
          break
        default:
          showError(error.message || 'Login failed. Please try again.')
      }
    } else {
      showError('Something went wrong. Please try again.')
    }
  } finally {
    setLoading(false)
  }
}

async function handleForgotPassword(e) {
  e.preventDefault()
  const email = document.getElementById('email').value.trim()
  if (!email) {
    showError('Enter your email address above, then click "Forgot password?".')
    return
  }
  clearAlerts()
  try {
    await requestPasswordRecovery(email)
    showSuccess('Password reset link sent! Check your inbox.')
  } catch (error) {
    showError('Could not send recovery email. Please try again.')
  }
}

function showPasswordResetUI() {
  const container = document.getElementById('form-container')
  container.innerHTML = `
    <h2 class="form-title">Reset Password</h2>
    <p class="form-sub">Enter a new password for your account.</p>
    <div id="alert-error" class="alert alert-error"></div>
    <div id="alert-success" class="alert alert-success"></div>
    <form id="reset-form">
      <div class="form-group">
        <label class="form-label" for="new-password">New Password</label>
        <input class="form-input" type="password" id="new-password"
          placeholder="••••••••" required minlength="8" autocomplete="new-password"/>
      </div>
      <button type="submit" class="submit-btn" id="reset-btn">
        <span class="btn-text">Set New Password</span>
        <div class="spinner"></div>
      </button>
    </form>
    <div class="back-home"><a href="/">Back to BikeHub</a></div>
  `
  document.getElementById('reset-form').addEventListener('submit', async (e) => {
    e.preventDefault()
    const btn = document.getElementById('reset-btn')
    const errEl = document.getElementById('alert-error')
    const sucEl = document.getElementById('alert-success')
    btn.disabled = true
    btn.classList.add('loading')
    try {
      await updateUser({ password: document.getElementById('new-password').value })
      sucEl.textContent = 'Password updated! Redirecting to your home...'
      sucEl.classList.add('show')
      setTimeout(() => { window.location.href = '/home.html' }, 2000)
    } catch (_) {
      errEl.textContent = 'Could not update password. Please try again.'
      errEl.classList.add('show')
      btn.disabled = false
      btn.classList.remove('loading')
    }
  })
}

init()
