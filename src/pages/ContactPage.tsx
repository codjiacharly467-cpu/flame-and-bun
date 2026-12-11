import React, { useState } from 'react';
import { CheckCircle2, Clock, Instagram, Mail, MapPin, Phone, Send, Share2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PageMeta } from '../components/PageMeta';
import { isValidEmail } from '../utils/formatters';

interface ContactErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export const ContactPage: React.FC = () => {
  const { settings, addToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): ContactErrors => {
    const next: ContactErrors = {};
    if (name.trim().length < 2) next.name = 'Please enter your full name (at least 2 characters).';
    if (!isValidEmail(email)) next.email = 'Please enter a valid email address.';
    if (subject.trim().length < 3) next.subject = 'Please enter a brief subject.';
    if (message.trim().length < 10)
      next.message = 'Please enter a message of at least 10 characters.';
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setIsSubmitting(true);
    setSubmitted(false);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      addToast('Demo inquiry recorded', 'Simulated contact submission completed.', 'success');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    }, 350);
  };

  return (
    <>
      <PageMeta
        title={`Contact Us — ${settings.name}`}
        description="Get in touch with FLAME & BUN for catering, feedback, or demo support."
      />

      <section className="bg-charcoal border-b border-white/[0.07] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-flame">
            Get In Touch
          </span>
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold uppercase tracking-tight text-white mt-2">
            Contact The Kitchen
          </h1>
          <p className="text-sm sm:text-base text-muted mt-3 max-w-2xl">
            Questions about catering trays, group orders, or feedback? Send us a note below. In
            demo mode, form submissions are validated and simulated locally.
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-20 bg-obsidian">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Info Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-charcoal border border-white/[0.08] p-7 space-y-6">
              <h2 className="font-display text-3xl font-bold uppercase text-white">
                Direct Channels
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-obsidian border border-white/10 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-flame" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted font-semibold">
                      Demo Flagship Address
                    </p>
                    <p className="text-cream mt-0.5">{settings.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-obsidian border border-white/10 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-flame" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted font-semibold">
                      Phone
                    </p>
                    <p className="text-cream mt-0.5">{settings.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-obsidian border border-white/10 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-flame" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted font-semibold">
                      Email
                    </p>
                    <p className="text-cream mt-0.5">{settings.email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-obsidian border border-white/10 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-flame" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted font-semibold">
                      Hours
                    </p>
                    <p className="text-cream mt-0.5">{settings.openingHours.weekdays}</p>
                    <p className="text-muted">{settings.openingHours.weekends}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <p className="text-xs font-bold uppercase tracking-wider text-muted mb-3">
                  Follow {settings.name}
                </p>
                <div className="flex gap-3">
                  <a
                    href={settings.socialLinks.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-obsidian border border-white/10 px-4 py-2 text-xs font-semibold text-cream hover:border-flame/50 transition-colors"
                  >
                    <Instagram className="w-4 h-4 text-flame" />
                    Instagram
                  </a>
                  <a
                    href={settings.socialLinks.tiktok}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-obsidian border border-white/10 px-4 py-2 text-xs font-semibold text-cream hover:border-flame/50 transition-colors"
                  >
                    <Share2 className="w-4 h-4 text-flame" />
                    TikTok
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-charcoal border border-white/[0.08] p-7 sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                <h2 className="font-display text-3xl font-bold uppercase text-white">
                  Send A Message
                </h2>
                <span className="rounded-full bg-obsidian border border-white/10 px-3 py-1 text-[11px] text-muted">
                  Simulated Demo Form
                </span>
              </div>

              {submitted && (
                <div
                  role="status"
                  className="mb-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 p-4 flex items-start gap-3 text-sm text-emerald-300"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Demo message simulated successfully</p>
                    <p className="text-xs text-emerald-200/80 mt-0.5">
                      No backend email server is configured in this portfolio demo, so nothing was
                      transmitted externally.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-bold uppercase tracking-wider text-cream mb-2"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="Jordan Vance"
                      className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-3 text-sm text-white placeholder:text-muted/60 focus:outline-none focus:border-flame"
                    />
                    {errors.name && <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-bold uppercase tracking-wider text-cream mb-2"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="jordan@example.com"
                      className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-3 text-sm text-white placeholder:text-muted/60 focus:outline-none focus:border-flame"
                    />
                    {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-bold uppercase tracking-wider text-cream mb-2"
                  >
                    Subject *
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
                    }}
                    placeholder="Private event catering inquiry"
                    className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-3 text-sm text-white placeholder:text-muted/60 focus:outline-none focus:border-flame"
                  />
                  {errors.subject && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.subject}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-bold uppercase tracking-wider text-cream mb-2"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Tell us how we can help..."
                    className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-3 text-sm text-white placeholder:text-muted/60 focus:outline-none focus:border-flame resize-y"
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-flame px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  {isSubmitting ? 'Submitting Demo Inquiry...' : 'Submit Demo Inquiry'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
