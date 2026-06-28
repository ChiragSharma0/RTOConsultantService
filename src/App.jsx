import { useState, useEffect, useRef } from 'react';
import {
  Phone,
  Check,
  MapPin,
  Mail,
  Clock,
  CheckCircle,
  MessageSquare,
  ArrowRight,
  Star,
  Users,
  FileCheck,
  Headphones,
  Compass,
  Instagram
} from 'lucide-react';

// Google Sheets Integration Web App URL
// Replace this placeholder with your deployed Google Apps Script Web App URL
const GOOGLE_SHEETS_URL = 'https://script.google.com/macros/s/AKfycbzGGbLQCeok8otmWB5AC6RTHkSs3YeZpvle9x5JpOu1VvMEyFkpQXztry6N-X4p76mmtA/exec';

function AnimatedCounter({ target, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0);
  const elementRef = useRef(null);

  useEffect(() => {
    let started = false;
    let observer;
    const element = elementRef.current;

    const runCounter = () => {
      if (started) return;
      started = true;
      const startTime = performance.now();
      const end = parseInt(target, 10);
      
      const animate = (currentTime) => {
        const elapsedTime = currentTime - startTime;
        const progress = Math.min(elapsedTime / duration, 1);
        
        // Easing out quadratic
        const easeProgress = progress * (2 - progress);
        const currentCount = Math.floor(easeProgress * end);
        
        setCount(currentCount);
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setCount(end);
        }
      };
      
      requestAnimationFrame(animate);
    };

    if (element && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          runCounter();
          observer.disconnect();
        }
      }, { threshold: 0.1 });
      observer.observe(element);
    } else {
      runCounter();
    }

    return () => {
      if (observer) observer.disconnect();
    };
  }, [target, duration]);

  return <span ref={elementRef}>{count}{suffix}</span>;
}

function App() {
  // Form State
  const [formData, setFormData] = useState({ name: '', mobile: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  // Countdown State (dynamic countdown to midnight of the next odd day)
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const getNextOddDayMidnight = (date) => {
      const d = new Date(date);
      // Set to tomorrow at midnight (00:00:00)
      d.setHours(24, 0, 0, 0);
      // If tomorrow's date is even, keep adding days until we find an odd day
      while (d.getDate() % 2 === 0) {
        d.setDate(d.getDate() + 1);
      }
      return d.getTime();
    };

    const updateCountdown = () => {
      const now = Date.now();
      const targetTime = getNextOddDayMidnight(now);
      const difference = targetTime - now;

      if (difference <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
      } else {
        const hours = Math.floor(difference / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        setTimeLeft({ hours, minutes, seconds });
      }
    };

    // Run once immediately
    updateCountdown();

    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, []);

  // Form Handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (formError) setFormError('');
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError('Please enter your name');
      return;
    }
    if (!formData.mobile.trim() || formData.mobile.length < 10) {
      setFormError('Please enter a valid 10-digit mobile number');
      return;
    }

    setIsSubmitting(true);

    // Fallback: Simulated submission if URL is not configured
    if (!GOOGLE_SHEETS_URL || GOOGLE_SHEETS_URL.includes('YOUR_GOOGLE_APPS_SCRIPT')) {
      setTimeout(() => {
        setIsSubmitting(false);
        setSubmitSuccess(true);
        setFormData({ name: '', mobile: '', message: '' });
        // Auto-hide success message after 5 seconds
        setTimeout(() => setSubmitSuccess(false), 5000);
      }, 1000);
      return;
    }

    // Google Sheets Web App Submission (using no-cors & text/plain to bypass Google Apps Script preflight CORS redirect issues)
    fetch(GOOGLE_SHEETS_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain',
      },
      body: JSON.stringify({
        name: formData.name,
        mobile: formData.mobile,
        message: formData.message,
        timestamp: new Date().toISOString()
      })
    })
      .then(() => {
        setIsSubmitting(false);
        setSubmitSuccess(true);
        setFormData({ name: '', mobile: '', message: '' });
        setTimeout(() => setSubmitSuccess(false), 5000);
      })
      .catch((error) => {
        console.error('Error submitting to Google Sheets:', error);
        setIsSubmitting(false);
        setFormError('Failed to submit enquiry. Please try again or call us directly.');
      });
  };

  // Format countdown text helper
  const formatTime = (num) => String(num).padStart(2, '0');

  // Stats Data (50k+ and 100% animate, 1L+ and 24/7 remain static)
  const stats = [
    { target: 50, suffix: 'k+', animate: true, label: 'Happy Clients', icon: <Users size={28} className="text-blue-600" /> },
    { number: '1L+', animate: false, label: 'Applications Assisted', icon: <FileCheck size={28} className="text-blue-600" /> },
    { number: '24/7', animate: false, label: 'WhatsApp Support', icon: <Headphones size={28} className="text-blue-600" /> },
    { target: 100, suffix: '%', animate: true, label: 'Customer Guidance', icon: <Compass size={28} className="text-blue-600" /> }
  ];

  // Services Data (Screenshot 4)
  const services = [
    {
      id: 'new-dl',
      emoji: '🚗',
      title: 'New Driving Licence',
      image: '/assets/licence.jpg',
      docs: [
        'Aadhaar Card',
        'Age Proof (10th mark sheet/birth certificate)',
        'Address Proof',
        'Passport Size Photograph'
      ]
    },
    {
      id: 'international-dl',
      emoji: '🌏',
      title: 'International Driving Licence',
      image: '/assets/car.jpg',
      docs: [
        'Valid Indian Driving Licence',
        'Valid Passport & Visa copy',
        'Medical Certificate (Form 1A)',
        'Passport Size Photographs (3 copies)'
      ]
    },
    {
      id: 'rc-transfer',
      emoji: '🏍️',
      title: 'RC Transfer',
      image: '/assets/motorcycle.jpg',
      docs: [
        'Original Registration Certificate (RC)',
        'Aadhaar Card & PAN Card (Buyer & Seller)',
        'Valid Vehicle Insurance & PUC',
        'Passport Size Photos (Buyer & Seller)'
      ]
    },
    {
      id: 'heavy-dl',
      emoji: '🚛',
      title: 'Heavy Vehicle Driving Licence',
      image: '/assets/truck.jpg',
      docs: [
        '1 Year Old LMV Driving Licence',
        'Medical Certificate (Form 1A)',
        'Aadhaar Card & Age Proof',
        'Passport Size Photographs'
      ]
    }
  ];

  // Google Reviews Data
  const reviews = [
    {
      name: 'Akshat Srivastava',
      rating: 5,
      date: 'a week ago',
      text: 'Best RTO consultant in Ghaziabad. Fast and professional service for RC transfer and driving licence work. Highly recommended.',
      reply: 'Thankyou Sir For Your Valuable Feedback 😊',
      replyDate: '14 hours ago',
      color: 'blue'
    },
    {
      name: 'Sachin Menon',
      rating: 5,
      date: '3 weeks ago',
      text: 'Very professional and quick service. Staff behaviour was polite. They ensured that the whole process at the RTO was smooth and hassle-free. Highly recommended.',
      reply: 'Thankyou Sir For Your Valuable Feedback',
      replyDate: '3 weeks ago',
      color: 'teal'
    },
    {
      name: 'Pankaj Kumar',
      rating: 5,
      date: '4 weeks ago',
      text: 'Very professional service and quick 😊 Thanks for Saving My Time and money',
      reply: 'Thankyou sir for your valuable feedback',
      replyDate: '4 weeks ago',
      color: 'orange'
    },
    {
      name: 'Shalini Chopra',
      rating: 5,
      date: '2 months ago',
      text: 'I have used their services for the second time, and honestly, the experience has been even better than before. They are continuously improving their standard of service. Outstanding!',
      reply: 'Thank you ma\'am for your valuable feedback and trust in us.',
      replyDate: '2 months ago',
      color: 'purple'
    },
    {
      name: 'Prabhav Chaudhary',
      rating: 5,
      date: '3 months ago',
      text: 'Outstanding service! Navigating RTO paperwork can be a real headache, but Mr narendra chopra ji made the entire process incredibly smooth and stress-free.',
      reply: 'Thank you so much for your valuable feedback and 5-star rating. We truly appreciate your trust in our services. It was a pleasure assisting you.',
      replyDate: '3 months ago',
      color: 'pink'
    },
    {
      name: 'Mahima Bahal',
      rating: 5,
      date: '4 weeks ago',
      text: 'Fast response and extremely professional assistance. Highly recommend Narendra Chopra ji for any RTO related queries.',
      reply: 'Thank you so much for your valuable feedback! We truly appreciate your trust in our services. It was our pleasure assisting you.',
      replyDate: '3 weeks ago',
      color: 'green'
    }
  ];

  return (
    <>
      {/* Navigation Header */}
      <nav className="navbar">
        <div className="nav-container">
          <a href="#" className="logo-text">RTO Consultant Ghaziabad</a>
          <ul className="nav-links">
            <li><a href="#services" className="nav-link">Services</a></li>
            <li><a href="#contact" className="nav-link">Contact</a></li>
          </ul>
        </div>
      </nav>
      {/* Banner Graphic Section */}
      <section className="banner-section">
        <div className="banner-container">
          <img
            src="/assets/banner.jpg"
            alt="RTO Consultancy Serving With Trust Since 1992"
            className="banner-img"
          />
        </div>
      </section>

      {/* Hero Section */}
      <header className="hero-section">
        <div className="hero-container">
          <div className="hero-content">
            <div className="badge-row">
              <span className="badge-consultation">
                🎉 FREE Consultation for First 10 Customers
              </span>
              <span className="badge-timer">
                ⏳ Offer Ends In: {formatTime(timeLeft.hours)}h {formatTime(timeLeft.minutes)}m {formatTime(timeLeft.seconds)}s
              </span>
            </div>

            <h1 className="hero-title">RTO Consultant Ghaziabad</h1>
            <p className="hero-subtitle">
              New DL • International DL • RC Transfer • Heavy Vehicle DL
            </p>

            <div className="hero-buttons">
              <a href="tel:9213079480" className="btn-call">
                <Phone size={18} /> Call Now
              </a>
              <a href="https://wa.me/919213079480?text=Hi%20Narendra,%20I%20want%20to%20enquire%20about%20RTO%20services" target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
                <MessageSquare size={18} /> WhatsApp
              </a>
            </div>
          </div>

          {/* Quick Enquiry Card */}
          <div className="enquiry-card">
            <h3 className="enquiry-title">Quick Enquiry</h3>
            <form onSubmit={handleFormSubmit}>
              <div className="form-group">
                <input
                  type="text"
                  name="name"
                  placeholder="Name"
                  className="form-input"
                  value={formData.name}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <input
                  type="tel"
                  name="mobile"
                  placeholder="Mobile Number"
                  className="form-input"
                  value={formData.mobile}
                  onChange={handleInputChange}
                  maxLength={10}
                />
              </div>
              <div className="form-group">
                <textarea
                  name="message"
                  placeholder="Message"
                  className="form-textarea"
                  value={formData.message}
                  onChange={handleInputChange}
                />
              </div>

              {formError && (
                <div style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: '1rem', fontWeight: 500 }}>
                  {formError}
                </div>
              )}

              <button type="submit" className="btn-submit" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </button>

              {submitSuccess && (
                <div className="success-message">
                  Enquiry Submitted Successfully! We will call you soon.
                </div>
              )}
            </form>
          </div>
        </div>
      </header>


      {/* Why Choose Us Section */}
      <section className="stats-section">
        <div className="section-container">
          <h2 className="section-title">Why Choose Us?</h2>
          <div className="stats-grid">
            {stats.map((stat, idx) => (
              <div key={idx} className="stat-card">
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                  {stat.icon}
                </div>
                <div className="stat-number">
                  {stat.animate ? (
                    <AnimatedCounter target={stat.target} suffix={stat.suffix} />
                  ) : (
                    stat.number
                  )}
                </div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Services Section */}
      <section id="services" className="services-section">
        <div className="section-container">
          <h2 className="section-title">Our Services</h2>
          <div className="services-grid">
            {services.map((service) => (
              <div key={service.id} className="service-card">
                <div className="service-img-wrapper">
                  <img src={service.image} alt={service.title} className="service-img" />
                </div>
                <div className="service-info">
                  <div className="service-name">
                    <span>{service.emoji}</span> {service.title}
                  </div>

                  {/* Documents required container (Transition on hover) */}
                  <div className="service-docs">
                    <div className="docs-title">
                      📄 Documents Required:
                    </div>
                    <ul className="docs-list">
                      {service.docs.map((doc, idx) => (
                        <li key={idx} className="docs-item">
                          <Check size={14} className="text-green-500" /> {doc}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Google Reviews Testimonials Section */}
      <section className="testimonials-section">
        <div className="section-container">
          <div className="testimonials-header">
            <h2 className="section-title">What Our Clients Say</h2>
            <a
              href="https://maps.app.goo.gl/eDrS4nTBetRhjwbNA?g_st=ac"
              target="_blank"
              rel="noopener noreferrer"
              className="google-rating-display"
              style={{ textDecoration: 'none', cursor: 'pointer' }}
            >
              <span className="rating-num">5.0</span>
              <div className="rating-stars">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={18} fill="#fbbf24" stroke="none" />
                ))}
              </div>
              <span className="rating-count">(31 Google Reviews)</span>
            </a>
          </div>

          <div className="reviews-grid">
            {reviews.map((review, idx) => (
              <div key={idx} className="review-card">
                <div className="review-author-row">
                  <div className="author-info">
                    <div className={`author-avatar ${review.color}`}>
                      {review.name.charAt(0)}
                    </div>
                    <div>
                      <div className="author-name">{review.name}</div>
                      <div className="rating-stars" style={{ marginTop: '0.2rem' }}>
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={13} fill="#fbbf24" stroke="none" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="review-date">{review.date}</span>
                </div>

                <p className="review-content">"{review.text}"</p>

                {review.reply && (
                  <div className="review-reply">
                    <div className="reply-header">
                      Response from the owner • <span style={{ fontWeight: 400, color: '#9ca3af' }}>{review.replyDate}</span>
                    </div>
                    <p className="reply-text">{review.reply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer Section */}
      <footer id="contact" className="footer">
        <div className="footer-container">
          <div className="footer-brand">
            <div className="footer-brand-title">RTO Consultant Ghaziabad</div>
            <p className="footer-desc">
              Expert RTO consultancy services serving Ghaziabad and NCR since 1992. Save time and avoid the hassle with our transparent and reliable process.
            </p>
            <div className="footer-stamp-container">
              <img
                src="/assets/stamp_logo.jpg"
                alt="RTO Consultancy Certified Stamp"
                className="footer-stamp"
              />
            </div>
          </div>

          <div>
            <h4 className="footer-title">Quick Links</h4>
            <ul className="footer-links">
              <li><a href="#">Home</a></li>
              <li><a href="#services">Our Services</a></li>
              <li><a href="#contact">Contact Us</a></li>
              <li><a href="tel:9213079480">Call: Narendra Chopra</a></li>
              <li>
                <a href="https://maps.app.goo.gl/eDrS4nTBetRhjwbNA?g_st=ac" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <MapPin size={16} /> Our Office
                </a>
              </li>
              <li>
                <a href="https://www.instagram.com/r.t.o_services?igsh=dm9vY3A4ZmExeDN0" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Instagram size={16} /> Instagram
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-contact-info">
            <h4 className="footer-title">Contact Details</h4>
            <div className="contact-item">
              <Phone size={18} />
              <div>
                <p style={{ fontWeight: 600, color: '#ffffff' }}>Phone Number</p>
                <a href="tel:9213079480" style={{ color: 'inherit', textDecoration: 'none' }}>+91 9213079480</a>
                <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.1rem' }}> Narendra Chopra (RTO Advisor)</p>
              </div>
            </div>
            <div className="contact-item">
              <MapPin size={18} />
              <div>
                <p style={{ fontWeight: 600, color: '#ffffff' }}>Service Area</p>
                <a href="https://maps.app.goo.gl/eDrS4nTBetRhjwbNA?g_st=ac" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none', fontWeight: 500 }}>
                  Ghaziabad, Uttar Pradesh (View on Map)
                </a>
                <p style={{ marginTop: '0.2rem' }}>and adjoining NCR regions</p>
              </div>
            </div>
            <div className="contact-item">
              <Mail size={18} />
              <div>
                <p style={{ fontWeight: 600, color: '#ffffff' }}>Email Address</p>
                <a href="mailto:info@rtoconsultantghaziabad.com" style={{ color: 'inherit', textDecoration: 'none' }}>info@rtoconsultantghaziabad.com</a>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} RTO Consultant Ghaziabad. All Rights Reserved.</p>
          <p>Created by R.T.O Consultancy since 1992</p>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/919213079480?text=Hi%20Narendra,%20I%20want%20to%20enquire%20about%20RTO%20services"
        className="whatsapp-float"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact Narendra Chopra on WhatsApp"
      >
        <div className="whatsapp-pulse"></div>
        <MessageSquare size={30} fill="#ffffff" stroke="none" />
      </a>
    </>
  );
}

export default App;
