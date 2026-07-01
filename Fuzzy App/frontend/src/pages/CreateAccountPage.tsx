import { useState } from 'react'
import type { FormEvent } from 'react'
import { authStore, useAuthStore } from '../lib/authStore'
import { navigateTo } from '../lib/navigation'

export default function CreateAccountPage() {
  const { loading, error } = useAuthStore()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      await authStore.register({ name, email, password })
      navigateTo('profile')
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
            <h2>Let's you in</h2>
            <h4 className="p-0">Hey, You have been missed!</h4>
          </div>
        </div>
      </div>
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="custom-container">
          {error ? <p className="auth-message error">{error}</p> : null}
          <div className="form-group">
            <label htmlFor="inputusername" className="form-label">
              Name
            </label>
            <div className="form-input mb-4">
              <input
                type="text"
                className="form-control"
                id="inputusername"
                placeholder="Enter Your Name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
              <i className="iconsax icons" data-icon="user-1"></i>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="inputemail" className="form-label">
              Email id
            </label>
            <div className="form-input mb-4">
              <input
                type="email"
                className="form-control"
                id="inputemail"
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
          <div className="submit-btn">
            <button type="submit" className="btn auth-btn w-100" disabled={loading}>
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </div>
          <div className="division">
            <span>OR</span>
          </div>
          <h4 className="signup pt-0">
            Already have an account ?
            <a href="login.html">Sign in</a>
          </h4>
        </div>
      </form>
    </>
  )
}
