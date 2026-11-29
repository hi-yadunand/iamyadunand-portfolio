export const projects = {
  zappo: {
    title: "Zappo", cursorColor: "#a8e852",
    location: "India", label: "Web app", year: "2026",
    href: "https://codeandthrive.studio/case-studies/zappo-sports-booking-app",
    image: "/images/case-studies/zappo.webp",
  },
  tenorra: {
    title: "Tenorra Labs", cursorColor: "#399054",
    location: "India", label: "Website", year: "2024",
    href: "https://codeandthrive.studio/case-studies/tenorra-labs-consumer-products-website",
    image: "/images/case-studies/tenorra-labs.webp",
  },
  codeAndThrive: {
    title: "Code and Thrive", cursorTitle: "CodeandThrive", cursorColor: "#dc514c",
    location: "India", label: "Website", year: "2025",
    href: "https://codeandthrive.studio/",
    image: "/images/projects/codeandthrive.webp",
  },
  btpc4e: {
    title: "BTPC4E Xelerator", cursorColor: "#2468c5",
    location: "USA", label: "Website", year: "2026",
    href: "https://codeandthrive.studio/case-studies/btpc4e-xelerator-enterprise-website-ai-redesign",
    image: "/images/case-studies/btpc4e.webp",
  },
  zion: {
    title: "Zion Piling", cursorColor: "#e2ad26",
    location: "India", label: "Website", year: "2026",
    href: "https://codeandthrive.studio/case-studies/zion-piling-website-crm-digital-marketing",
    image: "/images/case-studies/zion-piling.webp",
  },
  karuvin: {
    title: "Karuvin", cursorColor: "#bd3037",
    location: "Singapore", label: "Website", year: "2025",
    href: "https://codeandthrive.studio/case-studies/karuvin-builds-a-stronger-digital-presence",
    image: "/images/case-studies/karuvin.webp",
  },
  lobiatek: {
    title: "Lobiatek", cursorColor: "#7261e1",
    location: "Dubai", label: "Website", year: "2025",
    href: "https://codeandthrive.studio/case-studies/lobiatek-technology-solutions-website",
    image: "/images/case-studies/lobiatek.webp",
  },
  a1FinishPainting: {
    title: "A1 Finish Painting", cursorColor: "#bc9350",
    location: "Australia", label: "Website", year: "2024",
    href: "https://codeandthrive.studio/case-studies/a1-finish-painting-website",
    image: "/images/case-studies/a1-finish-painting.webp",
  },
  spakgen: {
    title: "Spakgen", cursorColor: "#0496d8",
    location: "Singapore", label: "Website", year: "2023",
    href: "https://codeandthrive.studio/case-studies/spakgen-cleaning-services-website-development",
    image: "/images/case-studies/spakgen.webp",
  },
  tarsx: {
    title: "TARSX Robot", cursorColor: "#d78346",
    location: "India", label: "Robotics", year: "2024",
    href: "https://tarsx.space/",
  },
  startupGrow: {
    title: "Startup Grow", cursorColor: "#cb71a1",
    location: "India", label: "Full stack", year: "2026",
    href: "https://startup-grow-sand.vercel.app/",
    image: "/images/projects/startupgrow.webp",
  },
};

export function projectCursorAttributes({ title, cursorTitle = title, cursorColor }) {
  return {
    "data-cursor-label": cursorTitle,
    "data-cursor-color": cursorColor,
  };
}
