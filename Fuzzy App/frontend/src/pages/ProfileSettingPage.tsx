import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { authStore, useAuthStore } from '../lib/authStore'
import { navigateTo } from '../lib/navigation'

export default function ProfileSettingPage() {
  const { user, loading, error } = useAuthStore()
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const avatar = user?.avatar || '/assets/images/icons/profile1.png'

  useEffect(() => {
    setName(user?.name || '')
    setEmail(user?.email || '')
    setPhone(user?.phone || '')
  }, [user])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      await authStore.updateProfile({ name, email, phone })
      navigateTo('profile')
    } catch {
      // Error is surfaced from the global auth store.
    }
  }

  return (
    <>
      <header className="profile-header section-t-space">
        <div className="custom-container">
          <div className="header-panel">
            <a href="profile.html">
              <i className="iconsax back-btn" data-icon="arrow-left"></i>
            </a>
            <h3>Profile</h3>
          </div>
          <div className="profile-setting-pic mx-auto">
            <img className="img-fluid img" src={avatar} alt="profile" />
          </div>
        </div>
      </header>
      <form className="theme-form profile-setting mt-5" onSubmit={handleSubmit}>
        <div className="custom-container">
          {error ? <p className="auth-message error">{error}</p> : null}
          <div className="form-group d-block">
            <label htmlFor="inputname" className="form-label">
              Name
            </label>
            <div className="form-input mb-4">
              <input
                type="text"
                className="form-control"
                id="inputname"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
              <i className="iconsax icons" data-icon="user-1"></i>
            </div>
          </div>
          <div className="form-group d-block">
            <label htmlFor="inputuseremail" className="form-label">
              Email id
            </label>
            <div className="form-input mb-4">
              <input
                type="email"
                className="form-control"
                id="inputuseremail"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <i className="iconsax icons" data-icon="mail"></i>
            </div>
          </div>
          <div className="form-group d-block">
            <label htmlFor="inputusernumber" className="form-label">
              Phone Number
            </label>
            <div className="form-input">
              <input
                type="tel"
                className="form-control"
                id="inputusernumber"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
              <i className="iconsax icons" data-icon="phone"></i>
            </div>
          </div>
          <div className="footer-modal d-flex gap-3">
            <a href="profile.html" className="btn gray-btn btn-inline mt-0 w-50">
              Cancel
            </a>
            <button type="submit" className="theme-btn btn btn-inline mt-0 w-50" disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </form>
      <section className="panel-space"></section>
    </>
  )
}
