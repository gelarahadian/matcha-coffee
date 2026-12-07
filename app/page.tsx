import { ScrollSequence } from "./scroll-sequence";

export default function Home() {
  return (
    <main>
      <ScrollSequence />
      <section id="details" className="details-section relative isolate px-5 py-24 sm:px-10 lg:px-20 lg:py-36" aria-labelledby="details-title">
        <div className="details-inner mx-auto max-w-7xl">
          <div className="details-intro">
            <p className="section-label">The blend</p>
            <h2 id="details-title" className="details-title">A little calm.<br /><span>A lot of character.</span></h2>
            <p className="details-description">Earthy matcha meets the depth of espresso. Two distinct notes, one unmistakable drink.</p>
          </div>

          <div className="ingredient-row" aria-label="Ingredients">
            <div className="ingredient-item">
              <span className="ingredient-number" aria-hidden="true">01</span>
              <div>
                <h3>Matcha</h3>
                <p>Green, smooth, and unmistakable.</p>
              </div>
            </div>
            <div className="ingredient-item">
              <span className="ingredient-number" aria-hidden="true">02</span>
              <div>
                <h3>Espresso</h3>
                <p>Deep, bold, and beautifully direct.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="order" className="order-section px-5 py-24 sm:px-10 lg:px-20 lg:py-32" aria-labelledby="order-title">
        <div className="order-inner mx-auto max-w-7xl">
          <p className="section-label">Ready when you are</p>
          <h2 id="order-title">Make it<br /><span>your next stop.</span></h2>
          <div className="order-action">
            <p>Ask for <strong>Matcha Coffee</strong> at the counter.</p>
          </div>
        </div>
      </section>

      <footer className="site-footer px-5 pb-8 pt-24 sm:px-10 lg:px-20" aria-label="Footer">
        <div className="mx-auto max-w-7xl">
          <p className="footer-statement">A bold little pause in your day.</p>
          <div className="footer-meta">
            <a href="#top" aria-label="Matcha Coffee, back to top">MATCHA COFFEE</a>
            <span>Matcha × Espresso</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
