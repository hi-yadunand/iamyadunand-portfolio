import { projects } from "../site/projects.js";

// Keep the device cover and use the wide site capture in the detail view.
function caseStudy(project, summary) {
  const file = project.image.split("/").pop();
  return {
    ...project,
    image: `/images/project-gallery/${file}`,
    summary,
  };
}

export const showcase = [
  {
    ...projects.swarp,
    summary: "Swarp’s photography portfolio pairs black-and-white portraits with a moving showreel. The photographs fill the screen, with type set directly over each frame.",
    gallery: ["/images/showcase/swarp-profile.jpg", "/images/showcase/swarp-studio.jpg"],
  },
  {
    ...projects.zappo,
    image: "/images/projects/zappoapp.webp",
    summary: "Zappo helps players find nearby venues, check live availability and book a slot. Players can also join an open match when they need a team.",
  },
  caseStudy(projects.karuvin, "Karuvin’s website introduces its mechanical and electrical work in Singapore. Clients can explore installation and maintenance services and request a quote."),
  {
    ...projects.startupGrow,
    summary: "Startup Grow brings the studio’s services, work and contact form together so founders can explore past projects and discuss a new build.",
  },
  caseStudy(projects.lobiatek, "A website for a Dubai technology provider. It brings surveillance, access control, networking, fire safety and GPS services into one catalogue."),
  {
    ...projects.codeAndThrive,
    summary: "Code and Thrive’s studio site brings web development, product design and branding together. Case studies show how each service fits into a client project.",
    gallery: ["/images/code-thrive/digital-products.webp", "/images/code-thrive/brand-design.webp"],
  },
  caseStudy(projects.zion, "A website and CRM for a piling contractor. Visitors can review foundation services and submit enquiries that the team can track through each project."),
  {
    ...projects.smoothInnerwears,
    summary: "A product catalogue for retailers browsing Smooth Innerwears. Visitors can explore the collections and contact the brand about stocking its products.",
  },
  caseStudy(projects.tenorra, "Tenorra Labs uses its corporate site to introduce the company and its consumer technology products, including the sports booking platform Zappo."),
  caseStudy(projects.btpc4e, "BTPC4E Xelerator’s site explains how the platform automates SAP integration work and gives enterprise teams a way to request a demo."),
  {
    ...projects.tarsx,
    linkLabel: "Site source",
    cover: projects.tarsx.image,
    summary: "TARSX is a physical robot built around a Raspberry Pi. It combines custom hardware with Python software and conversational AI.",
  },
  caseStudy(projects.a1FinishPainting, "A painting contractor’s site for Melbourne homeowners and businesses. Visitors can compare residential and commercial services and request a quote."),
  caseStudy(projects.spakgen, "Spakgen’s site presents its professional cleaning services in Singapore. The blue and yellow design carries the company’s branding across desktop and mobile."),
];
