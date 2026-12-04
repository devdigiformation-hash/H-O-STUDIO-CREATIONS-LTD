import { SequenceConfig } from '../types';

export const CINEMATIC_SEQUENCES: SequenceConfig[] = [
  {
    id: "VIDEO_01",
    title: "Enterprise IT Consultancy & Strategic Leadership",
    subtitle: "Empowering British and multinational businesses with high-availability infrastructure, disciplined software engineering, and proactive technical advisory.",
    badge: "UK IT Consultancy",
    ctaText: "Explore IT Services",
    ctaAction: "services",
    desktopPosition: "fullscreen",
    mp4Src: "/videos/hero-office.mp4",
    webmSrc: "/videos/hero-office.webm",
    posterSrc: "/videos/hero-office-poster.webp",
    fps: 5,
    approvedDuration: 10.00,
    approvedEndSeconds: 10.00,
    trimPolicy: "0.000s - 10.000s (Full 50-frame sequence at 5fps; silent automatic playback)",
    validationStatus: "VERIFIED_10S"
  },
  {
    id: "VIDEO_02",
    title: "IT Infrastructure & Mission-Critical Support",
    subtitle: "Precision server rack deployment, hardened enterprise networks, on-site diagnostics, and 24/7 preventative operations.",
    badge: "Infrastructure & Systems",
    ctaText: "Request Technical Audit",
    ctaAction: "consultation",
    desktopPosition: "right",
    mp4Src: "/videos/server-room.mp4",
    webmSrc: "/videos/server-room.webm",
    posterSrc: "/videos/server-room-poster.webp",
    fps: 5,
    approvedDuration: 10.00,
    approvedEndSeconds: 10.00,
    trimPolicy: "0.000s - 10.000s (Full 50-frame sequence at 5fps; silent automatic playback)",
    validationStatus: "VERIFIED_10S"
  },
  {
    id: "VIDEO_03",
    title: "Software Development & Digital Solutions",
    subtitle: "Bespoke full-stack web platforms, distributed microservices, secure API layers, and intelligent database architectures engineered to scale.",
    badge: "Digital Engineering",
    ctaText: "Explore Solutions",
    ctaAction: "solutions",
    desktopPosition: "left",
    approvedDuration: 10.00,
    approvedEndSeconds: 10.00,
    trimPolicy: "Clean Architectural Placeholder Slot",
    validationStatus: "CLEAN_MEDIA_SLOT"
  },
  {
    id: "VIDEO_04",
    title: "Join Our Engineering Team",
    subtitle: "We are hiring an IT Technician (£35k–£45k) and Business Development Manager (£50k–£60k) to build resilient UK technology solutions.",
    badge: "Career Opportunities",
    ctaText: "View Open Vacancies & Apply",
    ctaAction: "careers",
    desktopPosition: "right",
    approvedDuration: 10.00,
    approvedEndSeconds: 10.00,
    trimPolicy: "Clean Architectural Placeholder Slot",
    validationStatus: "CLEAN_MEDIA_SLOT"
  }
];
