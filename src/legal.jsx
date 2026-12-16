import { ArrowRight } from 'lucide-react';

const pages = {
  '/disclosure': {
    title: 'Affiliate disclosure',
    sections: [
      [
        'How affiliate links work',
        'Some links on DreamSpaces Living are affiliate links. If you purchase through one of these links, we may earn a commission at no extra cost to you. A commission does not determine whether we feature a product. We aim to share ideas and products we believe may be useful, and clearly identify sponsored or gifted content where applicable.',
      ],
      [
        'Prices and retailers',
        'Product availability, descriptions and prices can change. The retailer’s checkout, terms, delivery, returns and privacy practices apply to purchases. Please verify all details directly with the retailer before ordering.',
      ],
      [
        'Questions',
        'For questions or concerns about an affiliate relationship, contact us using the link below.',
      ],
    ],
  },
  '/privacy': {
    title: 'Privacy policy',
    sections: [
      [
        'Information we receive',
        'We may receive information you choose to provide through newsletter signups and contact forms, such as your email address, name and message. Newsletter signups remain pending until you confirm through the email link. Contact messages are retained so we can respond. We use Resend to deliver email and Supabase to store relevant records.',
      ],
      [
        'How we use information',
        'We use submitted information to provide requested updates, respond to enquiries, maintain site security, and understand affiliate referrals. For referral attribution, we may record the product, source (Facebook, Instagram, Pinterest or this site), referring page and country code. Rate-limiting systems may temporarily store a keyed, non-reversible IP-derived value to reduce abuse; we do not intentionally store the raw IP in that counter.',
      ],
      [
        'Cookies, analytics and Pinterest',
        'Essential browser storage may remember your cookie choice and site preferences. Optional analytics and Pinterest Tag remain disabled unless you affirmatively accept optional measurement using the consent banner. You may withdraw or change your choice at any time using the privacy controls or by clearing this site’s storage. With consent, Pinterest and other configured measurement providers may receive browser/device and interaction information under their own terms.',
      ],
      [
        'Sharing and retention',
        'We do not sell personal information. We share data with service providers that help operate the site and deliver email, and where required for security or legal compliance. We keep information only as long as reasonably needed for the purposes described, legal obligations and dispute resolution, then delete or de-identify it where practicable. External retailer and social links are governed by their own privacy notices.',
      ],
      [
        'Your choices and rights',
        'You can unsubscribe from marketing emails using the link in the message and contact us to request access, correction or deletion of information we hold, subject to applicable law and verification. Depending on where you live, additional rights may apply, including rights to withdraw consent, object, restrict processing, receive a portable copy, or complain to a regulator.',
      ],
      [
        'India DPDP and GDPR considerations',
        'For people in India, this draft is intended to account for applicable requirements of the Digital Personal Data Protection Act, 2023 and rules as they come into force. Where consent is the basis for optional measurement, we seek a clear affirmative choice and provide a way to withdraw it. For people in the European Economic Area or United Kingdom, this draft considers GDPR/UK GDPR transparency, lawful basis, data-subject rights and consent for non-essential storage/access technologies. The applicable lawful basis, controller identity, cross-border transfer safeguards, retention periods and local representative details must be confirmed before publication.',
      ],
      [
        'Children and updates',
        'This site is not directed to children, and we do not knowingly collect children’s personal information. We may revise this notice as the site or applicable law changes; the posted revision date should be updated when that happens.',
      ],
      [
        'Contact',
        'For privacy requests or questions, contact us through the contact page. Please do not send sensitive personal information in a message.',
      ],
    ],
  },
  '/terms': {
    title: 'Terms of use',
    sections: [
      [
        'Using this site',
        'DreamSpaces Living provides editorial inspiration and general information. By using this site, you agree to use it lawfully and not interfere with its operation, security or other visitors’ use. We may update, suspend or remove content or features at any time.',
      ],
      [
        'No professional advice',
        'Ideas are provided for general inspiration, not professional, construction, horticultural, financial or safety advice. Conditions vary by location and project. Consult a qualified local professional before making decisions that affect safety, structures, electrical systems, plants, permits or your property.',
      ],
      [
        'Third-party links and products',
        'Links to retailers, social networks and other third parties are provided for convenience. We do not control or guarantee their content, services, pricing, availability, delivery or policies. Purchases are between you and the retailer and are subject to that retailer’s terms. Affiliate relationships are described in our disclosure.',
      ],
      [
        'Content and liability',
        'Unless otherwise noted, site content and branding belong to DreamSpaces Living or are used with permission. You may not reproduce substantial site content for commercial use without written permission. To the extent permitted by law, the site is provided as available without warranties, and we are not liable for indirect losses arising from reliance on its content or third-party services. Nothing here limits rights or liability that cannot legally be limited.',
      ],
      [
        'Governing law and changes',
        'These terms are a draft and do not yet specify governing law, dispute forum, business identity or service address. Those details require review before publication. We may revise these terms; the revision date should be updated when a final version is approved.',
      ],
    ],
  },
};

export default function Legal({ path }) {
  const page = pages[path] || pages['/privacy'];
  return (
    <main className="subpage">
      <article className="legal-page wrap">
        <span className="eyebrow">THE IMPORTANT DETAILS · DRAFT FOR REVIEW</span>
        <div className="legal-draft-notice" role="note">
          <strong>DRAFT — NOT LEGAL ADVICE.</strong> This template requires review and completion by
          qualified counsel before publication. In particular, confirm India DPDP Act/rules
          requirements, GDPR/UK GDPR applicability, lawful bases, retention, transfers,
          data-controller details and jurisdiction-specific rights.
        </div>
        <h1>{page.title}</h1>
        <p className="legal-updated">DRAFT · LAST REVIEWED DECEMBER 2026</p>
        {page.sections.map(([heading, body]) => (
          <section className="legal-section" key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
        <a className="text-link" href="/contact">
          Questions? Get in touch <ArrowRight size={15} />
        </a>
      </article>
    </main>
  );
}
