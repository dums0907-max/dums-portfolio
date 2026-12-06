export type ViewId =
  | 'home'
  | 'about'
  | 'skills'
  | 'work'
  | 'education'
  | 'contact';

export interface NavItem {
  id: ViewId;
  label: string;
  hash: `#${ViewId}`;
}

export interface SocialLink {
  id: 'github' | 'facebook';
  label: string;
  url: string;
  handle: string;
}

export interface EducationEntry {
  id: string;
  program: string;
  institution: string;
  year: string;
  description?: string;
  learningOutcomes?: readonly string[];
  keyTopics?: readonly string[];
  relatedSkills?: readonly string[];
  certificate?: {
    image: string;
    alt: string;
    href?: string;
  };
}

export interface LearningHighlight {
  id: string;
  title: string;
  relatedSkills: readonly string[];
}

export type AchievementType =
  | 'Certificate of Completion'
  | 'Academic Award'
  | 'Competition Recognition'
  | 'Training Achievement'
  | 'Workshop or Seminar'
  | 'Other Academic Accomplishment';

export interface AchievementEntry {
  id: string;
  type: AchievementType;
  title: string;
  institution: string;
  date: string;
  description: string;
  image?: string;
  credentialUrl?: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: readonly string[];
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  description: string;
  technologies: readonly string[];
  visualMotif: 'academic' | 'portfolio' | 'inventory' | 'network';
  image: string;
}

export interface SiteConfig {
  person: {
    name: string;
    shortName: string;
    monogram: string;
    greeting: string;
    role: string;
    tagline: string;
    heroSummary: string;
    email: string;
    about: string;
    aboutSupporting: string;
  };
  navigation: readonly NavItem[];
  socialLinks: readonly SocialLink[];
  education: readonly EducationEntry[];
  learningHighlights: readonly LearningHighlight[];
  achievements: readonly AchievementEntry[];
  skills: readonly SkillGroup[];
  projects: readonly ProjectItem[];
}

export const SITE_CONFIG: SiteConfig = {
  person: {
    name: 'James Blademyr P. Dum',
    shortName: 'James Dum',
    monogram: 'JD.',
    greeting: "Hi, I'm James.",
    role: 'Aspiring Software Developer',
    tagline: 'Building ideas into meaningful digital experiences.',
    heroSummary:
      'IT student building skills in programming, problem-solving, and developing practical projects.',
    email: 'jdum67@adssu.edu.ph',
    about:
      "Hi, I'm James Blademyr P. Dum, an IT student who enjoys learning how technology works and using it to solve real problems. I'm building my skills in programming, problem-solving, and developing practical projects, and I'm always looking for new things to learn, whether it's a new tool, language, or way of thinking.",
    aboutSupporting: 'Curious by nature. Building through practice.',
  },
  navigation: [
    { id: 'home', label: 'Home', hash: '#home' },
    { id: 'about', label: 'About', hash: '#about' },
    { id: 'skills', label: 'Skills', hash: '#skills' },
    { id: 'work', label: 'Work', hash: '#work' },
    { id: 'education', label: 'Education', hash: '#education' },
    { id: 'contact', label: 'Contact', hash: '#contact' },
  ],
  socialLinks: [
    {
      id: 'github',
      label: 'GitHub',
      url: 'https://github.com/dums0907-max',
      handle: 'dums0907-max',
    },
    {
      id: 'facebook',
      label: 'Facebook',
      url: 'https://www.facebook.com/profile.php?id=61583485933035',
      handle: 'James Blademyr P. Dum',
    },
  ],
  education: [
    {
      id: 'web-dev-fundamentals',
      program: 'Web Development Fundamentals',
      institution: 'Learning Academy',
      year: '2026',
      description: '',
      learningOutcomes: [],
      keyTopics: [],
      relatedSkills: [],
    },
    {
      id: 'intro-to-networking',
      program: 'Introduction to Networking',
      institution: 'Training Institute',
      year: '2026',
      description: '',
      learningOutcomes: [],
      keyTopics: [],
      relatedSkills: [],
    },
  ],
  learningHighlights: [
    {
      id: 'web-development',
      title: 'Web Development',
      relatedSkills: ['HTML/CSS', 'JavaScript'],
    },
    {
      id: 'programming-fundamentals',
      title: 'Programming Fundamentals',
      relatedSkills: ['Python', 'Java', 'C/C++', 'JavaScript', 'PHP'],
    },
    {
      id: 'database-concepts',
      title: 'Database Concepts',
      relatedSkills: ['SQL', 'MySQL'],
    },
    {
      id: 'networking-fundamentals',
      title: 'Networking Fundamentals',
      relatedSkills: ['Networking basics', 'Troubleshooting'],
    },
  ],
  achievements: [],
  skills: [
    {
      id: 'programming-languages',
      category: 'Programming languages',
      items: ['Python', 'Java', 'C/C++', 'JavaScript', 'PHP'],
    },
    {
      id: 'web-and-database',
      category: 'Web and database',
      items: ['HTML/CSS', 'SQL', 'MySQL'],
    },
    {
      id: 'tools-and-environments',
      category: 'Tools and environments',
      items: ['Git/GitHub', 'VS Code', 'Linux'],
    },
    {
      id: 'networking',
      category: 'Networking',
      items: ['Networking basics', 'Troubleshooting'],
    },
    {
      id: 'professional-skills',
      category: 'Professional skills',
      items: ['Problem-solving', 'Teamwork', 'Time management'],
    },
  ],
  projects: [
    {
      id: 'student-grade-management',
      number: '01',
      title: 'Student Grade Management System',
      description:
        'A web-based system for recording students, subjects, and grades, with login, add/edit/delete features, and automatic grade computation.',
      technologies: ['PHP', 'MySQL', 'HTML/CSS', 'Bootstrap'],
      visualMotif: 'academic',
      image: '/images/projects/student-grade-management.webp',
    },
    {
      id: 'personal-portfolio-website',
      number: '02',
      title: 'Personal Portfolio Website',
      description:
        'A responsive portfolio site showing my about me, skills, and projects, designed to work on both desktop and mobile.',
      technologies: ['HTML5', 'CSS3', 'JavaScript'],
      visualMotif: 'portfolio',
      image: '/images/projects/personal-portfolio-website.webp',
    },
    {
      id: 'inventory-management-system',
      number: '03',
      title: 'Inventory Management System',
      description:
        'A desktop or web app for tracking products, stock levels, and sales, with search and low-stock alerts.',
      technologies: ['Java (or Python)', 'MySQL'],
      visualMotif: 'inventory',
      image: '/images/projects/inventory-management-system.webp',
    },
    {
      id: 'home-network-security-plan',
      number: '04',
      title: 'Home Network Setup and Security Plan',
      description:
        'A small LAN design with router configuration, IP addressing, Wi-Fi security, and basic troubleshooting documentation.',
      technologies: ['TCP/IP', 'Cisco Packet Tracer', 'Network security basics'],
      visualMotif: 'network',
      image: '/images/projects/home-network-security-plan.webp',
    },
  ],
};
