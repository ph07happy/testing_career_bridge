import React, { useState } from 'react';
import RotaryWheel from '../../components/RotaryWheel/RotaryWheel';
import FormField from '../../components/FormField/FormField';
import { useToast } from '../../components/Toast/Toast';
import { ROTARACT_DISTRICT_URL } from '../../utils/constants';
import { validateEmail, validatePhone } from '../../utils/validators';
import { sanitizeObject } from '../../utils/security';
import { Mail, Phone, MapPin, Send, MessageSquare, CheckCircle2 } from 'lucide-react';
import './Contact.css';

export const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: ''
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Your name is required';
    const emailErr = validateEmail(formData.email);
    if (emailErr) newErrors.email = emailErr;

    if (formData.phone) {
      const phoneErr = validatePhone(formData.phone);
      if (phoneErr) newErrors.phone = phoneErr;
    }

    if (!formData.message.trim()) newErrors.message = 'Please provide your message';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please resolve the errors highlighted below.');
      return;
    }

    setSubmitting(true);
    // Sanitize and simulate safe submission
    const cleanData = sanitizeObject(formData);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      toast.success('Your message has been received! Our district team will contact you shortly.');
    }, 800);
  };

  return (
    <div className="contact-page-root">
      <section className="contact-hero-section">
        <div className="container contact-hero-container">
          <RotaryWheel size={48} />
          <span className="contact-hero-tag">Rotaract District 3011</span>
          <h1 className="contact-hero-title">Connect With Career Bridge</h1>
          <p className="contact-hero-subtitle">
            Have questions about employer partnerships, student applications, or District 3011 initiatives? We are here to help.
          </p>
        </div>
      </section>

      <section className="contact-form-section">
        <div className="container contact-grid-container">
          {/* Contact Details Card */}
          <div className="contact-info-col card">
            <h3 className="contact-info-heading">District Information</h3>
            <p className="contact-info-desc">
              Career Bridge is organized and operated voluntarily under the Vocational Service Avenue of Rotaract District 3011.
            </p>

            <div className="contact-channels-list">
              <div className="contact-channel-item">
                <div className="channel-icon">
                  <Mail size={20} />
                </div>
                <div>
                  <span className="channel-label">Official Email</span>
                  <a href="mailto:info@rotaract3011.org" className="channel-value">
                    info@rotaract3011.org
                  </a>
                </div>
              </div>

              <div className="contact-channel-item">
                <div className="channel-icon">
                  <Phone size={20} />
                </div>
                <div>
                  <span className="channel-label">District Secretariate</span>
                  <span className="channel-value">+91 (District 3011)</span>
                </div>
              </div>

              <div className="contact-channel-item">
                <div className="channel-icon">
                  <MapPin size={20} />
                </div>
                <div>
                  <span className="channel-label">Jurisdiction</span>
                  <span className="channel-value">Delhi, NCR, Haryana &amp; Surrounds</span>
                </div>
              </div>
            </div>

            <div className="contact-rotary-box">
              <span className="rotary-box-title">Official Portal</span>
              <p className="rotary-box-text">Explore other district youth programs, events and fellowships.</p>
              <a
                href={ROTARACT_DISTRICT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                rotaract3011.org ↗
              </a>
            </div>
          </div>

          {/* Contact Form Card */}
          <div className="contact-form-col card">
            {submitted ? (
              <div className="contact-success-state">
                <div className="success-icon-badge">
                  <CheckCircle2 size={48} />
                </div>
                <h3>Message Sent Successfully!</h3>
                <p>
                  Thank you for reaching out to Career Bridge. A representative from the Rotaract District 3011
                  Vocational Service Team will review your inquiry and follow up via email.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({
                      name: '',
                      email: '',
                      phone: '',
                      subject: 'General Inquiry',
                      message: ''
                    });
                  }}
                  className="btn btn-primary"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h3 className="form-card-title">Send Us a Direct Message</h3>
                <p className="form-card-subtitle">
                  Fill out the form below and we will get back to you within 24-48 business hours.
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    label="Full Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Riya Sharma"
                    required
                    error={errors.name}
                  />

                  <FormField
                    label="Email Address"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="riya@example.com"
                    required
                    error={errors.email}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    label="Mobile Number (Optional)"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 9876543210"
                    error={errors.phone}
                  />

                  <FormField
                    label="Inquiry Topic"
                    name="subject"
                    type="select"
                    value={formData.subject}
                    onChange={handleChange}
                    options={[
                      { value: 'General Inquiry', label: 'General Inquiry' },
                      { value: 'Employer Partnership', label: 'Employer Partnership' },
                      { value: 'Candidate Application Help', label: 'Candidate Application Help' },
                      { value: 'District 3011 Clubs', label: 'District 3011 Clubs' }
                    ]}
                  />
                </div>

                <FormField
                  label="Your Message"
                  name="message"
                  type="textarea"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="How can our Vocational Service team assist you?"
                  required
                  rows={5}
                  error={errors.message}
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary btn-lg w-full"
                >
                  <Send size={18} />
                  <span>{submitting ? 'Sending Message...' : 'Submit Inquiry'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
