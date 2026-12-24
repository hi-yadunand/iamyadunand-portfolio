import { projects } from "../site/projects.js";
import { media } from "../site/media.js";

const details = {
  swarp: {
    imageSize: { width: 1440, height: 960 },
    summary: "I built Swarp’s photography portfolio around a sequence of black-and-white fashion portraits. The headline sits over the opening shot, and a showreel adds motion between stills. On mobile, I kept the portrait full screen with a single orange button to explore the work.",
    gallery: [
      { src: media("/images/showcase/swarp-profile.webp"), alt: "Black-and-white portrait in profile", width: 1920, height: 1080 },
      { src: media("/images/showcase/swarp-studio.webp"), alt: "Studio portrait of two models in side light", width: 1920, height: 1080 },
    ],
  },
  zappo: {
    imageSize: { width: 1600, height: 862 },
    image: media("/images/projects/zappoapp.webp"),
    alt: "Zappo venue search with sport and city filters",
    galleryAlt: "Two phone screens showing Zappo’s venue listings and a football pitch booking",
    summary: "Zappo helps people find a place to play and someone to play with. Players can search by sport and location, compare nearby venues and book an available time. If they’re short a teammate, they can join an open match instead.",
  },
  karuvin: {
    galleryAlt: "Karuvin’s red and black identity on a laptop, phone and business cards",
    summary: "Karuvin handles mechanical and electrical work for buildings in Singapore. The website separates new installations from ongoing maintenance so visitors can find the right service for their building. A quote request gives them a place to describe the work they need.",
  },
  startupGrow: {
    imageSize: { width: 1600, height: 862 },
    summary: "I built Startup Grow’s site for founders planning their first launch. The project pages show examples of the studio’s websites, branding and marketing work. From there, founders can pick a service and send the team a brief.",
    gallery: [
      { src: media("/images/showcase/startup-grow.webp"), alt: "Startup Grow project index featuring website development", width: 1440, height: 960 },
    ],
  },
  lobiatek: {
    galleryAlt: "Lobiatek’s services page on a laptop alongside branded stationery and a brochure",
    summary: "Lobiatek supplies technology systems for buildings and vehicles in Dubai. The site groups cameras, access control, networking, fire safety and GPS tracking by service. Visitors can start with a specific need, such as managing building access, and explore related systems from there.",
  },
  codeAndThrive: {
    imageSize: { width: 1600, height: 862 },
    summary: "I paired each of Code and Thrive’s studio services with a client project. Someone looking for an app developer, for example, can follow the Zappo case study from the original booking problem through to the screens players use to find a game.",
    gallery: [
      { src: media("/images/code-thrive/digital-products.webp"), alt: "Product dashboard and mobile interface from the studio’s digital products page", width: 1200, height: 800 },
      { src: media("/images/code-thrive/brand-design.webp"), alt: "Business cards, stationery and packaging from the brand design page", width: 1200, height: 800 },
    ],
  },
  zion: {
    galleryAlt: "Zion Piling’s website on a laptop beside its mobile enquiry form",
    summary: "Zion Piling’s website and CRM cover both sides of a project enquiry. Clients can review the contractor’s foundation services and submit details about a site. The team can then track that enquiry in the CRM as the conversation turns into a project.",
  },
  smoothInnerwears: {
    imageSize: { width: 1440, height: 960 },
    summary: "I designed the Smooth Innerwears catalogue for retailers deciding which styles to stock. Large photographs sit alongside links to each collection. On smaller screens, retailers can browse the range and contact the brand about a product without leaving the catalogue.",
    gallery: [
      { src: media("/images/showcase/smooth-innerwears.webp"), alt: "Product photograph from the pink Smooth Innerwears campaign", width: 1690, height: 931 },
    ],
  },
  tenorra: {
    galleryAlt: "Tenorra Labs’ desktop and mobile layouts featuring the green Zappo football graphic",
    summary: "Tenorra Labs builds consumer technology products in India. Its website introduces the company through Zappo, a platform for booking sports venues. Visitors can read about the team’s work, see how the product helps players find a game and follow the link to the app.",
  },
  btpc4e: {
    galleryAlt: "Laptop showing the BTPC4E Xelerator dashboard and demo request button",
    summary: "BTPC4E Xelerator automates parts of the work involved in connecting SAP systems. I put the dashboard beside the product introduction so enterprise teams can see what a migration looks like before they request a demo.",
  },
  tarsx: {
    linkLabel: "Site source",
    summary: "TARSX is a robotics experiment built around a Raspberry Pi. I paired custom hardware with Python and conversational AI to explore how a physical robot can respond in conversation. The project site documents the build, from mechanical observations and custom parts to code.",
    gallery: [
      { src: media("/images/showcase/tarsx-build-log.webp"), alt: "TARSX build log with navigation for mechanical notes, parts and code", width: 1440, height: 900 },
    ],
  },
  a1FinishPainting: {
    galleryAlt: "Residential painting page on a laptop and phone with paint swatches and brushes",
    summary: "A1 Finish Painting works with homeowners and businesses in Melbourne. The site gives residential and commercial customers separate starting points. Visitors can read about the painting services that fit their property, then request a quote or call the team directly.",
  },
  spakgen: {
    galleryAlt: "Spakgen’s blue and yellow cleaning services page on desktop and mobile",
    summary: "I used Spakgen’s blue and yellow colours to frame photos of its cleaning team at work in Singapore. The homepage introduces the services and gives visitors a way to request a quote. On mobile, both actions sit near the top of the page.",
  },
};

// The homepage catalogue determines membership. Keep the editorial order above
// and append new projects even before their extended write-up is ready.
const keys = new Set([...Object.keys(details), ...Object.keys(projects)]);
export const showcase = [...keys].filter(key => Object.hasOwn(projects, key)).map(key => {
  const project = projects[key];
  const { galleryAlt, ...detail } = details[key] ?? {};
  return {
    ...project,
    image: galleryAlt ? project.image.replace("/case-studies/", "/project-gallery/") : project.image,
    imageSize: galleryAlt ? { width: 1360, height: 820 } : project.imageSize,
    summary: project.coverAlt ?? project.alt,
    gallery: galleryAlt ? [{
      src: project.image.replace("/case-studies/", "/showcase/"),
      alt: galleryAlt,
      width: 1536,
      height: 1024,
    }] : [],
    ...detail,
  };
});

// Keep the cover visible until the first alternate is ready.
export function projectPreviews(project) {
  const detail = showcase.find(entry => entry.href === project.href);
  if (!detail) return [];
  const images = new Set([detail.image, ...detail.gallery.map(item => item.src)]);
  images.delete(project.cover ?? project.image);
  return [...images];
}
