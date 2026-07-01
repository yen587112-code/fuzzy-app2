import { useState } from 'react'
import type { FormEvent } from 'react'
import { authStore, useAuthStore } from '../lib/authStore'
import { navigateTo } from '../lib/navigation'

export default function LoginPage() {
  const { loading, error } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      await authStore.login({ email, password })
      navigateTo('landing')
    } catch {
      // Error is surfaced from the global auth store.
    }
  }

  return (
    <>
      <div className="auth-img">
        <img className="img-fluid auth-bg" src="/assets/images/background/auth_bg.jpg" alt="auth_bg" />
        <div className="auth-content">
          <div>
            <h2>Hello Again!</h2>
            <h4 className="p-0">Welcome back, You have been missed!</h4>
          </div>
        </div>
      </div>
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="custom-container">
          {error ? <p className="auth-message error">{error}</p> : null}
          <div className="form-group">
            <label htmlFor="inputusername" className="form-label">
              Email id
            </label>
            <div className="form-input mb-4">
              <input
                type="email"
                className="form-control"
                id="inputusername"
                placeholder="Enter Your Email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <i className="iconsax icons" data-icon="mail"></i>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="inputPassword" className="form-label">
              Password
            </label>
            <div className="form-input">
              <input
                type="password"
                className="form-control"
                id="inputPassword"
                placeholder="Enter Your Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={6}
              />
              <i className="iconsax icons" data-icon="key"></i>
            </div>
          </div>
          <div className="option mt-3">
            <div className="form-check">
              <input className="form-check-input" type="checkbox" id="flexCheckDefault" />
              <label className="form-check-label" htmlFor="flexCheckDefault">
                Remember me
              </label>
            </div>
            <a className="forgot" href="forgot-password.html">
              Forgot password?
            </a>
          </div>
          <div className="submit-btn">
            <button type="submit" className="btn auth-btn w-100" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
          <div className="division">
            <span>OR</span>
          </div>
          <ul className="social-media">
            <li>
              <a href="https://www.facebook.com/login/" target="_blank" rel="noreferrer">
                <img className="img-fluid icons" src="/assets/images/svg/facebook.svg" alt="facebook" />
              </a>
            </li>
            <li>
              <a href="https://www.google.co.in/" target="_blank" rel="noreferrer">
                <img className="img-fluid icons" src="/assets/images/svg/google.svg" alt="google" />
              </a>
            </li>
            <li>
              <a href="https://www.apple.com/in/" target="_blank" rel="noreferrer">
                <img className="img-fluid icons" src="/assets/images/svg/apple.svg" alt="apple" />
              </a>
            </li>
          </ul>
          <h4 className="signup">
            Don't have an account ?
            <a href="create-account.html">Sign up</a>
          </h4>
        </div>
      </form>
    </>
  )
}
