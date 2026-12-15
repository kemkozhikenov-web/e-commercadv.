import { useState, type FormEvent } from "react";
import { ArrowRight, Check, MapPin } from "lucide-react";
export default function Contact() {
  const [sent, setSent] = useState(false);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(true);
  }
  return (
    <section className="wrap contact-page">
      <div className="page-heading">
        <p className="eyebrow">A little help, whenever you need it</p>
        <h1>We’re here to help.</h1>
        <p>
          Questions about your order, our food or campus delivery?
          <br />
          Get in touch with UniFest.
        </p>
      </div>
      <div className="contact-layout">
        <div>
          {sent ? (
            <div className="contact-success" role="status">
              <Check size={32} />
              <h2>
                Message received.
                <br />
                Well, almost.
              </h2>
              <p>
                This is a simulated confirmation for our university project.
                Your message has not been sent or stored, and no reply will be
                issued.
              </p>
              <button className="text-link" onClick={() => setSent(false)}>
                Try the form again <ArrowRight size={17} />
              </button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <p className="form-note">
                Demo contact form · Please use sample information.
              </p>
              <div className="form-grid">
                <label className="field">
                  Name
                  <input
                    name="name"
                    autoComplete="name"
                    required
                    maxLength={100}
                    placeholder="Your name"
                  />
                </label>
                <label className="field">
                  Email
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={200}
                    placeholder="you@example.com"
                  />
                </label>
                <label className="field full">
                  Subject
                  <select name="subject" required defaultValue="">
                    <option value="" disabled>
                      How can we help?
                    </option>
                    <option>Campus delivery</option>
                    <option>Ingredients & allergens</option>
                    <option>My demo order</option>
                    <option>Something else</option>
                  </select>
                </label>
                <label className="field full">
                  Message
                  <textarea
                    name="message"
                    required
                    minLength={10}
                    maxLength={2000}
                    rows={6}
                    placeholder="Tell us a little more…"
                  />
                </label>
              </div>
              <button className="button" type="submit">
                Send demo message <ArrowRight size={17} />
              </button>
              <p className="demo-note">
                Demonstration only. This form does not transmit your
                information.
              </p>
            </form>
          )}
        </div>
        <aside id="delivery" className="faq">
          <p className="eyebrow">Good to know</p>
          <h2>
            Campus life,
            <br />
            made simpler.
          </h2>
          {[
            [
              "How does campus delivery work?",
              "In our proposed service, meals arrive at your residence or a permitted collection point. Campus rules determine whether delivery can reach your dorm. This prototype does not dispatch orders.",
            ],
            [
              "What dormitory information do I need?",
              "Choose your university and campus, then enter your building and room. If entry is restricted, enter reception or an approved campus collection point instead. You can also enter your own university.",
            ],
            [
              "Can I choose a delivery time?",
              "Yes. The demo checkout offers breakfast, lunch and evening windows for tomorrow. These illustrate the service and do not reserve an actual delivery.",
            ],
            [
              "Where can I check ingredients and allergens?",
              "Every product page includes an ingredients and allergens section. Recipes are sample content. Confirm all ingredients and cross-contact risks before purchasing real food.",
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          <p className="contact-location">
            <MapPin size={16} /> Made for student life in Shanghai.
          </p>
        </aside>
      </div>
    </section>
  );
}
