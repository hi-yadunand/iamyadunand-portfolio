import Reveal from "../../components/Reveal";
import { TitleReveal } from "@/components/ui/title-reveal";
import { CookieSettingsButton } from "@/components/ui/consent-banner";
import { SiteFrame } from "../site/site-frame";
import { PageIntro } from "../site/page-intro";
import { pageMetadata } from "../site/metadata";
import styles from "./privacy.module.css";

export const metadata = pageMetadata.privacy;

const UPDATED = "23 December 2026";
const EMAIL = "yadunandpavithran05@gmail.com";

const cookies = [
  { name: "yadunand-theme", purpose: "Remembers whether you chose the light or dark theme.", type: "Necessary", duration: "1 year" },
  { name: "yadunand-consent", purpose: "Remembers whether you accepted or declined analytics cookies.", type: "Necessary", duration: "1 year (6 months if declined)" },
  { name: "_ga", purpose: "Google Analytics: tells visits apart without identifying you.", type: "Analytics, only if you accept", duration: "2 years" },
  { name: "_ga_<id>", purpose: "Google Analytics: keeps the state of your current visit.", type: "Analytics, only if you accept", duration: "2 years" },
];

function Section({ number, id, title, children }) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <div className={styles.lead}>
        <Reveal className="label"><span className="text-signal">{number}</span></Reveal>
        <TitleReveal as="h2" id={`${id}-title`} className={`display ${styles.heading}`}>{title}</TitleReveal>
      </div>
      <div className={styles.copy}>{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <SiteFrame page="privacy">
      <main>
        <PageIntro
          title="Privacy Policy"
          label={`Last updated · ${UPDATED}`}
          description="I'm a freelance developer and designer. This page explains what personal data I handle when you visit this site, get in touch or work with me, why I handle it, and the choices you have."
        />

        <div className={`shell ${styles.sections}`}>
          <Section number="00" id="statement" title="Privacy statement">
            <p data-fade-text="">This website, iamyadunand.com, is run by me, Yadunand Pavithran, a freelance developer and designer based in Bangalore, India. I work for myself as a freelancer, not as a company, and I am personally responsible for the personal data described on this page.</p>
            <dl className={styles.details}>
              <div><dt>Name</dt><dd>Yadunand Pavithran</dd></div>
              <div><dt>Works as</dt><dd>Freelance developer and designer</dd></div>
              <div><dt>Based in</dt><dd>Bangalore, India</dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
            </dl>
            <p data-fade-text="">For any privacy question, request or complaint, email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
          </Section>

          <Section number="01" id="collect" title="What I collect">
            <p data-fade-text="">If you simply browse this website, I do not collect your name, email address or any other personal details. I only process personal data when you get in touch, when we work together, or when you allow analytics.</p>
            <h3>Details you send me</h3>
            <ul className={styles.list}>
              <li>Your name</li>
              <li>Your email address</li>
              <li>Your company or organisation, if you share it</li>
              <li>Your phone number, if you share it</li>
              <li>The content of your message and your project details, such as the services you need and your budget</li>
              <li>Billing details needed to send invoices, if you become a client</li>
            </ul>
            <p data-fade-text="">The contact form on this site does not store anything. It opens your own email app, and I only receive the email you choose to send.</p>
            <h3>Usage data, if you allow it</h3>
            <p data-fade-text="">Only if you click “Accept” in the cookie notice, Google Analytics records how the site is used: the pages you visit, how long you stay, how you reached the site, your device and browser type, and your approximate location (country and city). Google Analytics does not log or store IP addresses.</p>
            <h3>Hosting</h3>
            <p data-fade-text="">This site is hosted on GitHub Pages. GitHub may log the IP address of visitors to keep its service secure. I do not have access to these logs and do not use IP addresses for tracking.</p>
          </Section>

          <Section number="02" id="purpose" title="How I use it">
            <p data-fade-text="">I only use personal data when I have a valid reason to:</p>
            <ul className={styles.list}>
              <li><strong>Replying to you</strong>: answering your enquiry, because you asked me to.</li>
              <li><strong>Discussing and quoting for projects</strong>: understanding what you need and preparing a quote.</li>
              <li><strong>Delivering work you hire me for</strong>: designing, building and communicating about your project, as part of our agreement.</li>
              <li><strong>Invoicing and administration</strong>: keeping the records required by Indian tax and accounting law.</li>
              <li><strong>Improving this website</strong>: understanding which pages are useful, only with your consent, which you can withdraw at any time.</li>
            </ul>
            <p data-fade-text="">I don’t sell your data or use it for advertising.</p>
          </Section>

          <Section number="03" id="retention" title="How long I keep it">
            <p data-fade-text="">I keep personal data no longer than I need it:</p>
            <ul className={styles.list}>
              <li><strong>Enquiries</strong>: up to 12 months after our last contact, unless we work together.</li>
              <li><strong>Project records</strong>: as long as needed for the work, my accounts and my legal duties, such as the period Indian tax law requires for invoices.</li>
              <li><strong>Analytics data</strong>: 14 months, after which Google deletes it automatically.</li>
            </ul>
          </Section>

          <Section number="04" id="sharing" title="Who I share it with">
            <p data-fade-text="">I never sell your personal data. I only share it with:</p>
            <ul className={styles.list}>
              <li><strong>Code and Thrive</strong>: I take on some projects, usually larger ones, together with the digital agency <a href="https://codeandthrive.studio" rel="external noopener" target="_blank">Code and Thrive</a>. I’ll ask you before sharing your enquiry or project details with them. From then on, they also handle your data under <a href="https://codeandthrive.studio/privacy" rel="external noopener" target="_blank">their own privacy policy</a>.</li>
              <li><strong>Service providers</strong> that help run this site and my work: Google for email (Gmail) and analytics (Tag Manager and Analytics), and GitHub for hosting (GitHub Pages). See the <a href="https://policies.google.com/privacy" rel="external noopener" target="_blank">Google Privacy Policy</a> and the <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" rel="external noopener" target="_blank">GitHub Privacy Statement</a>.</li>
              <li><strong>Authorities</strong>: only where the law requires it.</li>
            </ul>
            <p data-fade-text="">Links to other websites, such as project and social profiles, are covered by those websites’ own privacy policies.</p>
          </Section>

          <Section number="05" id="cookies" title="Cookies and Google Analytics">
            <p data-fade-text="">This site uses Google Analytics through Google Tag Manager, with Google Consent Mode. Analytics cookies are only set after you click “Accept”. If you decline, no analytics cookies are set. Advertising features are turned off and never used.</p>
            <p data-fade-text="">Two small cookies are always used, because they are needed to remember your choices. They do not track you.</p>
            <div className={styles.tableWrap} data-lenis-prevent="">
              <table className={styles.table}>
                <thead>
                  <tr><th scope="col">Cookie</th><th scope="col">Purpose</th><th scope="col">Type</th><th scope="col">Expires</th></tr>
                </thead>
                <tbody>
                  {cookies.map(cookie => (
                    <tr key={cookie.name}>
                      <th scope="row"><code>{cookie.name}</code></th>
                      <td>{cookie.purpose}</td>
                      <td>{cookie.type}</td>
                      <td>{cookie.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h3>How to opt out</h3>
            <ul className={styles.list}>
              <li>Click “Decline” in the cookie notice, or change your choice at any time with the button below. Declining also removes analytics cookies that were already set.</li>
              <li>Clear or block cookies in your browser settings.</li>
              <li>Install Google’s <a href="https://tools.google.com/dlpage/gaoptout" rel="external noopener" target="_blank">Google Analytics opt-out browser add-on</a>.</li>
            </ul>
            <p data-fade-text="">Read more about <a href="https://policies.google.com/technologies/partner-sites" rel="external noopener" target="_blank">how Google uses data from sites that use its services</a>.</p>
            <div className={styles.actions}><CookieSettingsButton /></div>
          </Section>

          <Section number="06" id="rights" title="Your rights">
            <p data-fade-text="">You can ask to see the personal data I hold about you, correct it, or delete it. You can also withdraw your consent at any time, and nominate someone to exercise these rights for you, for example if you die or are unable to act yourself. These rights come from India’s Digital Personal Data Protection Act, 2023 and, where it applies to you, the GDPR.</p>
            <p data-fade-text="">Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and I will respond within 30 days. I may ask you to confirm your identity first, so I don’t share your data with someone else.</p>
            <p data-fade-text="">You may also have the right to complain to your data protection authority, including the Data Protection Board of India where applicable.</p>
          </Section>

          <Section number="07" id="security" title="Security">
            <p data-fade-text="">I take reasonable steps to protect your data against misuse, loss and unauthorised access. This site is served only over a secure HTTPS connection. Still, no online system is completely secure.</p>
            <p data-fade-text="">If you think your data is not properly secured or see signs of misuse, please email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
          </Section>

          <Section number="08" id="children" title="Children">
            <p data-fade-text="">This site and my services aren’t intended for anyone under 18. I don’t knowingly collect data from children. If you believe a child has sent me personal data, email me and I will delete it.</p>
          </Section>

          <Section number="09" id="countries" title="Other countries">
            <p data-fade-text="">I’m based in India, but some of my service providers, such as Google and GitHub, may process data in other countries, including the United States. They protect it with their own safeguards, such as Standard Contractual Clauses.</p>
          </Section>

          <Section number="10" id="changes" title="Changes">
            <p data-fade-text="">Updates to this policy will be posted on this page with a new date. The date at the top always shows the latest version.</p>
          </Section>
        </div>
      </main>
    </SiteFrame>
  );
}
