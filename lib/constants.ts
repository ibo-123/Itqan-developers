export const SITE = {
  name: "ITQAN DEVELOPERS",
  arabicName: "إتقان",
  tagline: "Code with Purpose. Build with Mastery.",
  meaning:
    "Mastery, precision, dedication, and doing work with quality.",
  university: "Adama Science and Technology University (ASTU)",
  universityShort: "ASTU",
  email: "astumsjbootcamp2026@gmail.com",
} as const;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/#what-we-do", label: "What We Do" },
  { href: "/#community", label: "Our Community" },
  { href: "/projects", label: "Projects" },
  { href: "/#recruitment", label: "Recruitment" },
  { href: "/contact", label: "Contact" },
] as const;

export const NAV_UTILITY_LINKS = [
  { href: "/status", label: "Track Application" },
  { href: "/apply", label: "Apply" },
] as const;

export const TIME_COMMITMENTS = [
  { id: "1-2", label: "1–2 hours" },
  { id: "3-4", label: "3–4 hours" },
  { id: "5-6", label: "5–6 hours" },
  { id: "7-8", label: "7–8 hours" },
  { id: "8+", label: "8+ hours" },
] as const;

export const GENDERS = [
  { id: "male", label: "Male" },
  { id: "female", label: "Female" },
] as const;

/** Areas of interest — not guaranteed seat assignments. */
export const INTERESTS = [
  {
    id: "frontend",
    title: "Frontend Development",
    description: "Interfaces, accessibility, and modern web UI.",
  },
  {
    id: "backend",
    title: "Backend Development",
    description: "APIs, services, and server-side systems.",
  },
  {
    id: "fullstack",
    title: "Full-Stack Development",
    description: "End-to-end product delivery across the stack.",
  },
  {
    id: "uiux",
    title: "UI/UX Design",
    description: "User research, flows, and interface design.",
  },
  {
    id: "database",
    title: "Database Engineering",
    description: "Data modeling, storage, and query reliability.",
  },
  {
    id: "devops",
    title: "DevOps and Cloud",
    description: "Deployment, infrastructure, and operations.",
  },
  {
    id: "qa",
    title: "Quality Assurance and Testing",
    description: "Validation, quality, and continuous improvement.",
  },
  {
    id: "research",
    title: "Technical Research and Innovation",
    description: "Exploration of emerging ideas and experimentation.",
  },
] as const;

export const ACTIVITIES = [
  {
    title: "Production-level development",
    description:
      "Work together on production websites, apps, and platforms with members who already have development knowledge.",
  },
  {
    title: "Technical learning and knowledge sharing",
    description: "Grow through peer learning, mentorship, and shared practice.",
  },
  {
    title: "Collaborative projects",
    description:
      "Contribute to team initiatives with members who have already built projects.",
  },
  {
    title: "Programming and problem-solving",
    description: "Strengthen analytical thinking through real technical challenges.",
  },
  {
    title: "Innovation and experimentation",
    description: "Explore new tools, ideas, and approaches with curiosity.",
  },
  {
    title: "Community programs and bootcamps",
    description:
      "Prepare bootcamps and other initiative programs that serve the wider community.",
  },
] as const;

export const JOIN_BENEFITS = [
  "Build production-level projects with other developers.",
  "Work on real websites, apps, and platforms.",
  "Collaborate with Muslim students who already have development knowledge.",
  "Improve technical and problem-solving skills through shipped work.",
  "Learn from other developers.",
  "Develop teamwork and communication skills.",
  "Build a professional portfolio.",
  "Prepare bootcamps and other community initiative programs.",
] as const;

export const ELIGIBILITY = [
  "Muslim ASTU student with knowledge in software development.",
  "Some experience building projects, not only classroom interest.",
  "Readiness to work with the team on production-level projects.",
  "Willingness to contribute to bootcamps and other community programs.",
  "Professional communication and respect for team values.",
] as const;

export const RECRUITMENT_STAGES = [
  "Application submitted",
  "Committee review",
  "First selection result",
] as const;

export const FAQ_ITEMS = [
  {
    question: "What is ITQAN DEVELOPERS?",
    answer:
      "ITQAN DEVELOPERS is an Islamic-inspired coding and technology community at ASTU, organized by ASTU_MSJ. Members with development knowledge work together on production-level projects and contribute to community programs such as bootcamps.",
  },
  {
    question: "Who can apply?",
    answer:
      "Muslim ASTU students who already have knowledge in development and some experience building projects can apply to join the community.",
  },
  {
    question: "Do I need previous programming experience?",
    answer:
      "Yes. Applicants should already have development knowledge and some experience building projects.",
  },
  {
    question: "Can beginners apply?",
    answer:
      "No. ITQAN DEVELOPERS looks for Muslim students who already know development and have built projects.",
  },
  {
    question: "What skills are required?",
    answer:
      "Development knowledge, project-building experience, responsibility, and readiness to collaborate on production work and community programs.",
  },
  {
    question: "What happens after submitting an application?",
    answer:
      "This form is the first selection. You receive a private tracking code, the committee reviews your information, and you can check the result on the Track Application page.",
  },
  {
    question: "How are applicants selected?",
    answer:
      "The first selection is based on the information you submit. The committee reviews development knowledge, project experience, and readiness to contribute.",
  },
  {
    question: "What commitment is expected from members?",
    answer:
      "Members are expected to contribute to production-level projects, bootcamps, and other community programs with reliability and respect.",
  },
  {
    question: "What types of projects does the team work on?",
    answer:
      "ITQAN DEVELOPERS, organized by ASTU_MSJ, works on production-level websites, applications, and platforms, and also prepares bootcamps and other community initiative programs.",
  },
] as const;

export const CORE_VALUES = [
  { title: "Mastery (Itqan)", description: "Pursue quality in every detail." },
  { title: "Collaboration", description: "Build better together than alone." },
  { title: "Integrity", description: "Act with honesty and accountability." },
  { title: "Innovation", description: "Seek creative, purposeful solutions." },
  {
    title: "Continuous Learning",
    description: "Grow through practice and shared knowledge.",
  },
  {
    title: "Responsibility",
    description: "Own outcomes and support the community.",
  },
  {
    title: "Knowledge Sharing",
    description: "Lift others as you develop your craft.",
  },
] as const;

export const FEATURED_PROJECTS = [
  {
    slug: "astu-msj",
    name: "ASTU_MSJ",
    status: "In Progress",
    description:
      "A web platform initiative under ITQAN DEVELOPERS, organized by ASTU_MSJ, alongside other production projects and community programs.",
    tags: ["Web Platform", "Community Project"],
  },
] as const;

export const HOW_WE_WORK = [
  {
    step: "01",
    title: "Learn together",
    description: "We grow through shared practice, feedback, and curiosity.",
  },
  {
    step: "02",
    title: "Collaborate by interest",
    description: "Members contribute across design, engineering, QA, and research.",
  },
  {
    step: "03",
    title: "Build with mastery",
    description: "We ship thoughtfully — clean work, usable design, and quality.",
  },
  {
    step: "04",
    title: "Share and improve",
    description: "Knowledge is shared so every member advances with the team.",
  },
] as const;

export const STATUS_LABELS: Record<string, string> = {
  pending: "Submitted",
  submitted: "Submitted",
  under_review: "Under Review",
  accepted: "Passed first selection",
  rejected: "Not selected",
};
