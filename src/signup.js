import { signup, getUser, AuthError, MissingIdentityError } from '@netlify/identity'

const errorAlert = document.getElementById('alert-error')
const successAlert = document.getElementById('alert-success')
const submitBtn = document.getElementById('submit-btn')
const signupForm = document.getElementById('signup-form')
const formSection = document.getElementById('form-section')
const emailSentState = document.getElementById('email-sent-state')

function showError(msg) {
  errorAlert.textContent = msg
  errorAlert.classList.add('show')
  successAlert.classList.remove('show')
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
  const user = await getUser()
  if (user) {
    window.location.href = '/home.html'
    return
  }

  signupForm.addEventListener('submit', handleSignup)
}

async function handleSignup(e) {
  e.preventDefault()
  clearAlerts()
  setLoading(true)

  const fullName = document.getElementById('full-name').value.trim()
  const email = document.getElementById('email').value.trim()
  const password = document.getElementById('password').value

  try {
    const user = await signup(email, password, { full_name: fullName })

    if (user.emailVerified) {
      window.location.href = '/home.html'
    } else {
      document.getElementById('sent-email').textContent = email
      formSection.style.display = 'none'
      emailSentState.classList.add('show')
    }
  } catch (error) {
    if (error instanceof MissingIdentityError) {
      showError('Authentication service unavailable. Please try again later.')
    } else if (error instanceof AuthError) {
      switch (error.status) {
        case 403:
          showError('Signups are currently disabled. Please contact the site admin.')
          break
        case 422:
          showError('Invalid email or weak password (minimum 8 characters required).')
          break
        default:
          showError(error.message || 'Signup failed. Please try again.')
      }
    } else {
      showError('Something went wrong. Please try again.')
    }
  } finally {
    setLoading(false)
  }
}

init()
