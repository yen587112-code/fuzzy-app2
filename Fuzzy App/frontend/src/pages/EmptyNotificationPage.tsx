export default function EmptyNotificationPage() {
  return (
    <>
    <header className="section-t-space">
      <div className="custom-container">
        <div className="header-panel">
          <a href="landing.html">
            <i className="iconsax back-btn" data-icon="arrow-left"></i>
          </a>
          <h3>
            Notification
          </h3>
        </div>
      </div>
    </header>
    <section className="section-b-space pt-0">
      <div className="custom-container">
        <div className="empty-tab">
          <img className="img-fluid empty-img w-100" src="/assets/images/gif/notifiction.gif" alt="empty-bell" />
          <h2>
            No Notifications Found!!
          </h2>
          <h5 className="mt-3">
            You don’t have new notification right now. If we received anything we will notify you.
          </h5>
          <a href="notification.html" className="btn theme-btn w-100 mt-5" role="button">
            Refresh
          </a>
        </div>
      </div>
    </section>
    </>
  )
}
