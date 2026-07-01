export default function LanguagePage() {
  return (
    <>
    <header className="section-t-space">
      <div className="custom-container">
        <div className="header-panel">
          <a href="profile.html">
            <i className="iconsax back-btn" data-icon="arrow-left"></i>
          </a>
          <h3>
            Languages
          </h3>
        </div>
      </div>
    </header>
    <section className="section-b-space">
      <div className="custom-container">
        <ul className="language-list">
          <li className="w-100">
            <div className="form-check form-check-reverse">
              <label className="form-check-label" htmlFor="radio1">
                English
              </label>
              <input className="form-check-input" type="radio" name="exampleRadios" id="radio1" value="option1" defaultChecked />
            </div>
          </li>
          <li className="w-100">
            <div className="form-check form-check-reverse">
              <label className="form-check-label" htmlFor="radio2">
                Spanish
              </label>
              <input className="form-check-input" type="radio" name="exampleRadios" id="radio2" value="option2" />
            </div>
          </li>
          <li className="w-100">
            <div className="form-check form-check-reverse">
              <label className="form-check-label" htmlFor="radio3">
                France
              </label>
              <input className="form-check-input" type="radio" name="exampleRadios" id="radio3" value="option3" />
            </div>
          </li>
          <li className="w-100">
            <div className="form-check form-check-reverse">
              <label className="form-check-label" htmlFor="radio4">
                Portuguese
              </label>
              <input className="form-check-input" type="radio" name="exampleRadios" id="radio4" value="option4" />
            </div>
          </li>
          <li className="w-100">
            <div className="form-check form-check-reverse">
              <label className="form-check-label" htmlFor="radio5">
                Russian
              </label>
              <input className="form-check-input" type="radio" name="exampleRadios" id="radio5" value="option5" />
            </div>
          </li>
          <li className="w-100">
            <div className="form-check form-check-reverse">
              <label className="form-check-label" htmlFor="radio6">
                Chinese
              </label>
              <input className="form-check-input" type="radio" name="exampleRadios" id="radio6" value="option6" />
            </div>
          </li>
        </ul>
      </div>
    </section>
    </>
  )
}
