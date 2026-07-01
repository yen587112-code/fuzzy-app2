import { authStore, useAuthStore } from '../lib/authStore'
import { navigateTo } from '../lib/navigation'

export default function ProfilePage() {
  const { user, isAuthenticated } = useAuthStore()
  const displayName = user?.name || 'Guest user'
  const avatar = user?.avatar || '/assets/images/icons/profile1.png'

  const handleLogout = () => {
    authStore.logout()
    navigateTo('login')
  }

  return (
    <>
    <header className="profile-header section-t-space">
      <div className="custom-container">
        <div className="header-panel">
          <h3>
            Profile
          </h3>
        </div>
        <div className="d-flex align-items-center gap-2">
          <div className="profile-pic mt-5">
            <img className="img-fluid img" src={avatar} alt="profile" />
          </div>
          <div className="profile-name d-flex align-items-center justify-content-between mt-3 w-100">
            <h4 className="theme-color">
              {displayName}
            </h4>
            <a href="profile-setting.html">
              <i className="iconsax edit-icon" data-icon="edit-1"></i>
            </a>
          </div>
        </div>
      </div>
    </header>
    <section className="section-b-space pt-0">
      <div className="custom-container">
        <ul className="profile-list">
          <li>
            <a href="order-history.html" className="profile-box">
              <div className="profile-img">
                <i className="iconsax icon" data-icon="box"></i>
              </div>
              <div className="profile-details">
                <h4>
                  Orders
                </h4>
                <h5>
                  Ongoing orders, Recent orders..
                </h5>
              </div>
            </a>
          </li>
          <li>
            <a href="wishlist.html" className="profile-box">
              <div className="profile-img">
                <i className="iconsax icon" data-icon="heart"></i>
              </div>
              <div className="profile-details">
                <h4>
                  Wishlist
                </h4>
                <h5>
                  Your save product
                </h5>
              </div>
            </a>
          </li>
          <li>
            <a href="manage-payment.html" className="profile-box">
              <div className="profile-img">
                <i className="iconsax icon" data-icon="wallet-open"></i>
              </div>
              <div className="profile-details">
                <h4>
                  Payment
                </h4>
                <h5>
                  Saved card, Wallets
                </h5>
              </div>
            </a>
          </li>
          <li>
            <a href="manage-address.html" className="profile-box">
              <div className="profile-img">
                <i className="iconsax icon" data-icon="location"></i>
              </div>
              <div className="profile-details">
                <h4>
                  Saved Address
                </h4>
                <h5>
                  Home, Office
                </h5>
              </div>
            </a>
          </li>
          <li>
            <a href="language.html" className="profile-box">
              <div className="profile-img">
                <i className="iconsax icon" data-icon="translate"></i>
              </div>
              <div className="profile-details">
                <h4>
                  Language
                </h4>
                <h5>
                  Select your language here
                </h5>
              </div>
            </a>
          </li>
          <li>
            <a href="notification.html" className="profile-box">
              <div className="profile-img">
                <i className="iconsax icon" data-icon="bell-1"></i>
              </div>
              <div className="profile-details">
                <h4>
                  Notification
                </h4>
                <h5>
                  Offers, Order tracking messages
                </h5>
              </div>
            </a>
          </li>
          <li>
            <a href="setting.html" className="profile-box">
              <div className="profile-img">
                <i className="iconsax icon" data-icon="setting-1"></i>
              </div>
              <div className="profile-details">
                <h4>
                  Settings
                </h4>
                <h5>
                  app settings, Dark mode
                </h5>
              </div>
            </a>
          </li>
          <li>
            <a href="terms-conditions.html" className="profile-box">
              <div className="profile-img">
                <i className="iconsax icon" data-icon="info-circle"></i>
              </div>
              <div className="profile-details">
                <h4>
                  Terms &amp; Conditions
                </h4>
                <h5>
                  T&amp;C for use of platform
                </h5>
              </div>
            </a>
          </li>
          <li className="border-bottom-0">
            <a href="help.html" className="profile-box">
              <div className="profile-img">
                <i className="iconsax icon" data-icon="phone"></i>
              </div>
              <div className="profile-details">
                <h4>
                  Help
                </h4>
                <h5>
                  Customer Support, FAQs
                </h5>
              </div>
            </a>
          </li>
          <li className="border-bottom-0">
            {isAuthenticated ? (
              <button type="button" className="profile-box profile-action" onClick={handleLogout}>
                <div className="profile-img">
                  <i className="iconsax icon" data-icon="logout-1"></i>
                </div>
                <div className="profile-details">
                  <h4>
                    Logout
                  </h4>
                  <h5>
                    Sign out from this device
                  </h5>
                </div>
              </button>
            ) : (
              <a href="login.html" className="profile-box">
                <div className="profile-img">
                  <i className="iconsax icon" data-icon="login-1"></i>
                </div>
                <div className="profile-details">
                  <h4>
                    Login
                  </h4>
                  <h5>
                    Sign in to sync your profile
                  </h5>
                </div>
              </a>
            )}
          </li>
        </ul>
      </div>
    </section>
    <section className="panel-space"></section>
    <div className="navbar-menu">
      <ul>
        <li>
          <a href="landing.html">
            <div className="icon">
              <img className="unactive" src="/assets/images/svg/home.svg" alt="home" />
              <img className="active" src="/assets/images/svg/home-fill.svg" alt="home" />
            </div>
          </a>
        </li>
        <li>
          <a href="categories.html">
            <div className="icon">
              <img className="unactive" src="/assets/images/svg/categories.svg" alt="categories" />
              <img className="active" src="/assets/images/svg/categories-fill.svg" alt="categories" />
            </div>
          </a>
        </li>
        <li>
          <a href="cart.html">
            <div className="icon">
              <img className="unactive" src="/assets/images/svg/bag.svg" alt="bag" />
              <img className="active" src="/assets/images/svg/bag-fill.svg" alt="bag" />
            </div>
          </a>
        </li>
        <li>
          <a href="wishlist.html">
            <div className="icon">
              <img className="unactive" src="/assets/images/svg/heart.svg" alt="heart" />
              <img className="active" src="/assets/images/svg/heart-fill.svg" alt="heart" />
            </div>
          </a>
        </li>
        <li className="active">
          <a href="profile.html">
            <div className="icon">
              <img className="unactive" src="/assets/images/svg/profile.svg" alt="profile" />
              <img className="active" src="/assets/images/svg/profile-fill.svg" alt="profile" />
            </div>
          </a>
        </li>
      </ul>
    </div>
    </>
  )
}
