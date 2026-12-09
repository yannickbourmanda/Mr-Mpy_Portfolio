import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, Linkedin, Facebook, MessageCircle, Instagram, ArrowUpRight } from 'lucide-react';
import Section from '../components/ui/Section';
import { EmptyState, PageHero } from '../components/ui/Editorial';
import Button from '../components/ui/Button';
import { addDoc, collection, serverTimestamp, doc, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { PLATFORM_CONFIG } from '../config/platform';
import { toast } from 'sonner';
import { SEO } from '../components/SEO';
import { MPY_SETTINGS, MPY_CONTACT, MPY_IDENTITY } from '../content/mpyContent';

const XIcon = ({ size = 18, className = "" }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const getSocialIcon = (platform: string, size = 18) => {
  switch(platform) {
    case 'LinkedIn': return <Linkedin size={size} />;
    case 'Facebook': return <Facebook size={size} />;
    case 'X/Twitter': return <XIcon size={size} />;
    case 'WhatsApp': return <MessageCircle size={size} />;
    case 'Instagram': return <Instagram size={size} />;
    default: return <ArrowUpRight size={size} />;
  }
};

export default function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formLoadTime, setFormLoadTime] = useState<number>(0);
  const [settings, setSettings] = useState<any>(MPY_SETTINGS);
  const [contactData, setContactData] = useState<any>({});
  const [socialLinks, setSocialLinks] = useState<any[]>([]);

  useEffect(() => {
    setFormLoadTime(Date.now());

    const unsubContact = onSnapshot(doc(db, 'contact_page', PLATFORM_CONFIG.id), (docSnap) => {
      if (docSnap.exists()) {
        setContactData(docSnap.data());
      }
    });
    const unsubSettings = onSnapshot(doc(db, 'settings', PLATFORM_CONFIG.id), (docSnap) => {
      if (docSnap.exists()) {
        setSettings(docSnap.data());
      }
    });
    const unsubSocial = onSnapshot(query(collection(db, 'social_links'), where('platformId', '==', PLATFORM_CONFIG.id)), (snapshot) => {
      const sData = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a: any, b: any) => a.order - b.order)
        .filter((s: any) => s.location === 'contact' || s.location === 'both');
      setSocialLinks(sData);
    });
    return () => {
      unsubContact();
      unsubSettings();
      unsubSocial();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setIsSubmitting(true);

    const formData = new FormData(form);

    // 1. Honeypot anti-spam check (visually hidden field)
    if (formData.get('phone_optional')) {
      console.warn("Bot detected via honeypot");
      toast.success('Votre message a été transmis avec succès.'); // Fake success for bots
      setIsSubmitting(false);
      return;
    }

    // 2. Time-based spam check (forms submitted in < 3 seconds are usually bots)
    if (Date.now() - formLoadTime < 3000) {
      console.warn("Bot detected via time check");
      toast.success('Votre message a été transmis avec succès.'); // Fake success
      setIsSubmitting(false);
      return;
    }

    // 3. Simple Rate Limiting via localStorage
    const lastSubmit = localStorage.getItem('lastContactSubmit');
    if (lastSubmit && Date.now() - parseInt(lastSubmit) < 60000) {
      toast.error('Veuillez patienter une minute avant d\'envoyer un autre message.');
      setIsSubmitting(false);
      return;
    }

    const data = {
      platformId: PLATFORM_CONFIG.id || "unknown",
      firstName: formData.get('firstName') as string || "",
      lastName: formData.get('lastName') as string || "",
      email: formData.get('email') as string || "",
      subject: formData.get('subject') as string || "",
      message: formData.get('message') as string || "",
      name: `${formData.get('firstName') || ""} ${formData.get('lastName') || ""}`,
      isRead: false,
      createdAt: serverTimestamp()
    };

    try {
      // 1. Sauvegarde dans la base de données (CMS)
      await addDoc(collection(db, 'contact_messages'), data);

      // 2. Envoi de l'email automatique via l'API Node.js
      let emailDelivered = false;
      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });
        emailDelivered = response.ok;
        if (!response.ok) {
          console.warn(`Contact email was not sent (HTTP ${response.status}).`);
        }
      } catch (emailError) {
        console.warn('Contact email request failed:', emailError);
      }

      // Enregistrer le timestamp pour le rate limiting
      localStorage.setItem('lastContactSubmit', Date.now().toString());

      // Ne jamais annoncer un envoi réussi si la notification email a échoué.
      if (emailDelivered) {
        toast.success('Votre message a été transmis avec succès.');
      } else {
        toast.warning("Message enregistré. La notification email n'a pas pu être envoyée.");
      }
      form.reset();
    } catch (error) {
      console.error(error);
      toast.error('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasDirectDetails = Boolean(contactData.address || contactData.phone || contactData.email);
  const inputClass = "w-full border border-white/15 bg-navy px-4 py-3 text-white transition-colors focus:border-gold focus:outline-none";
  const labelClass = "mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-white/45";

  return (
    <div className="pt-24 lg:pt-32">
      <SEO
        title="Contact"
        description="Contactez Mpy Nangkere Bertrand via le formulaire du portfolio."
      />
      <Section bg="navy">
        <PageHero
          overtitle="Contact"
          title="Travaillons ensemble"
          description={contactData.description || MPY_CONTACT.description}
          index="Contact"
        />

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Form */}
          <div className="lg:col-span-7">
            <div className="border border-white/10 bg-navy-light p-7 sm:p-10 lg:p-12">
              <div className="mb-10 flex items-center justify-between border-b border-white/10 pb-5">
                <h2 className="font-serif text-2xl font-light text-white">Envoyer un message</h2>
                <span className="font-mono text-[10px] tracking-[0.3em] text-white/25">Formulaire</span>
              </div>

              <form className="space-y-10" onSubmit={handleSubmit}>
                {/* Honeypot field - visually hidden, not display:none to fool bots better */}
                <div style={{ position: 'absolute', left: '-5000px' }} aria-hidden="true">
                  <input type="text" name="phone_optional" tabIndex={-1} autoComplete="off" defaultValue="" />
                </div>

                <fieldset>
                  <legend className="mb-6 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
                    <span className="font-mono text-gold/50">01</span> Vos coordonnées
                  </legend>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div>
                      <label htmlFor="firstName" className={labelClass}>Prénom</label>
                      <input type="text" id="firstName" name="firstName" maxLength={50} autoComplete="given-name" className={inputClass} required />
                    </div>
                    <div>
                      <label htmlFor="lastName" className={labelClass}>Nom</label>
                      <input type="text" id="lastName" name="lastName" maxLength={50} autoComplete="family-name" className={inputClass} required />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="email" className={labelClass}>Email professionnel</label>
                      <input type="email" id="email" name="email" maxLength={100} autoComplete="email" className={inputClass} required />
                    </div>
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="mb-6 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
                    <span className="font-mono text-gold/50">02</span> Votre demande
                  </legend>
                  <div className="space-y-6">
                    <div>
                      <label htmlFor="subject" className={labelClass}>Objet</label>
                      <select id="subject" name="subject" className={`${inputClass} appearance-none rounded-none text-white/80`} required defaultValue="">
                        <option value="" disabled>Sélectionnez un sujet</option>
                        <option value="consulting">Demande de consulting</option>
                        <option value="partenariat">Proposition de partenariat</option>
                        <option value="intervention">Intervention / conférence</option>
                        <option value="autre">Autre demande</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="message" className={labelClass}>Message</label>
                      <textarea id="message" name="message" rows={5} maxLength={2000} minLength={10} className={`${inputClass} resize-none`} required />
                    </div>
                  </div>
                </fieldset>

                <div className="border-t border-white/10 pt-8">
                  <Button type="submit" variant="primary" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? 'Envoi...' : 'Envoyer le message'}
                  </Button>
                  <p className="mt-4 text-[10px] uppercase leading-relaxed tracking-[0.15em] text-white/25">
                    Les champs sont transmis au CMS et à la messagerie du site. Aucune donnée n'est partagée avec des tiers.
                  </p>
                </div>
              </form>
            </div>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-5">
            <div className="border border-white/10 bg-navy p-7 sm:p-10">
              <div className="mb-8 border-b border-white/10 pb-5">
                <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/50">
                  {contactData.title || 'Coordonnées'}
                </h2>
              </div>

              {hasDirectDetails ? (
                <ul className="divide-y divide-white/10">
                  {contactData.address && (
                    <li className="flex items-start gap-4 py-5 first:pt-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/10 text-gold">
                        <MapPin size={16} strokeWidth={1.5} />
                      </span>
                      <div>
                        <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.25em] text-white/35">Bureau</span>
                        <span className="text-sm font-light text-white/80 whitespace-pre-wrap">{contactData.address}</span>
                      </div>
                    </li>
                  )}
                  {contactData.phone && (
                    <li className="flex items-start gap-4 py-5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/10 text-gold">
                        <Phone size={16} strokeWidth={1.5} />
                      </span>
                      <div>
                        <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.25em] text-white/35">Téléphone</span>
                        <a href={`tel:${contactData.phone.replace(/[^0-9+]/g, '')}`} className="text-sm font-light text-white/80 transition-colors hover:text-gold">{contactData.phone}</a>
                      </div>
                    </li>
                  )}
                  {contactData.email && (
                    <li className="flex items-start gap-4 py-5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/10 text-gold">
                        <Mail size={16} strokeWidth={1.5} />
                      </span>
                      <div>
                        <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.25em] text-white/35">Email</span>
                        <a href={`mailto:${contactData.email}`} className="break-all text-sm font-light text-white/80 transition-colors hover:text-gold">{contactData.email}</a>
                      </div>
                    </li>
                  )}
                </ul>
              ) : (
                <>
                  <EmptyState
                    title="Coordonnées à venir"
                    description="Les coordonnées directes seront publiées après validation par le propriétaire du portfolio."
                    note="Le formulaire reste le canal principal."
                  />
                  <div className="mt-8 border-t border-white/10 pt-6">
                    <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold/70">Zone d'intervention</span>
                    <p className="mt-2 text-sm font-light leading-relaxed text-white/60">{MPY_IDENTITY.location}</p>
                    <p className="mt-2 text-[10px] uppercase leading-relaxed tracking-[0.15em] text-white/25">
                      {MPY_CONTACT.addressNote}
                    </p>
                  </div>
                </>
              )}

              {contactData.responseTime && (
                <div className="mt-8 border-t border-white/10 pt-6">
                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold/70">Délai de réponse</span>
                  <p className="mt-2 text-sm font-light leading-relaxed text-white/50">{contactData.responseTime}</p>
                </div>
              )}
            </div>

            {socialLinks.length > 0 && (
              <div className="mt-8">
                <span className="mb-4 block text-[10px] font-bold uppercase tracking-[0.25em] text-white/35">Réseaux</span>
                <div className="flex flex-wrap gap-3">
                  {socialLinks.map((social) => (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.platform}
                      className="flex h-12 w-12 items-center justify-center border border-white/10 text-white/50 transition-colors hover:border-gold hover:bg-gold hover:text-navy-dark"
                    >
                      {getSocialIcon(social.platform, 18)}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {settings.siteTitle && (
              <p className="mt-10 font-serif text-2xl italic text-white/15">{settings.siteTitle}</p>
            )}
          </div>
        </div>
      </Section>
    </div>
  );
}
