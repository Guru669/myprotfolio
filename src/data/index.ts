import type { Project, Skill } from '../types';
export const profile = {
  name: 'Guru Prasanth',
  email: 'gp3411349@gmail.com',
  github: 'https://github.com/guru669',
  username: 'guru669',
  resumeUrl: import.meta.env.VITE_RESUME_URL?.trim() || '',
  available: true,
  graduation: 2028,
  school: 'Sri Shakthi Institute of Engineering and Technology',
  department: 'Computer Science and Engineering',
  bio: "I'm Guru Prasanth, a Computer Science and Engineering student passionate about software development, modern web technologies and building useful digital products. I enjoy turning ideas into interactive applications and continuously improving my development skills through practical projects.",
};
export const roles = [
  'Python Full Stack Developer',
  'MERN Stack Developer',
  'Aspiring Data Analyst',
  'Software Developer',
];
export const navigation = [
  ['home', 'Home'],
  ['about', 'About'],
  ['skills', 'Skills'],
  ['projects', 'Projects'],
  ['journey', 'Journey'],
  ['contact', 'Contact'],
] as const;
export const groups: Record<string, string[]> = {
  Programming: ['Python', 'JavaScript', 'TypeScript', 'Java'],
  Frontend: ['React', 'HTML', 'CSS', 'Tailwind CSS'],
  Backend: ['Node.js', 'Express.js', 'FastAPI'],
  Database: ['MongoDB', 'MySQL'],
  Tools: ['Git', 'GitHub', 'VS Code', 'Vite'],
};
export const skills: Skill[] = Object.entries(groups).flatMap(
  ([category, names]) =>
    names.map((name) => ({ name, category, primary: name === 'Python' })),
);
export const projects: Project[] = [
  {
    id: 'complaint-hub',
    screenshot: '/media/complaint-hub.png',
    title: 'Complaint Hub',
    description:
      'A web-based complaint management system for submitting complaints and tracking their status efficiently.',
    technologies: ['PHP', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
    detail:
      'Complaint Hub provides an organized platform for maintaining complaint records, enabling administrators to review and resolve reported issues while keeping users informed through a simple, transparent interface.',
  },
  {
    id: 'tower-car-wagon',
    screenshot: '/media/tower-car-wagon.png',
    title: 'Southern Railway - Tower Car Wagon',
    description:
      'A railway engineering project exploring the Tower Car Wagon used in electrification and overhead equipment maintenance.',
    technologies: ['Railway Engineering', 'OHE Maintenance', 'Electrification'],
    visibility: 'Domain project',
    detail:
      'The project focuses on the role of the Tower Car Wagon in supporting railway electrical infrastructure, facilitating maintenance activities, and ensuring safe and efficient railway operations.',
  },
  {
    id: 'myml',
    screenshot: '/media/myml.webp',
    repoUrl: 'https://github.com/guru669/MYML-',
    title: 'MyML Studio',
    description:
      'A visual machine learning platform designed to help users build, train and deploy ML models without extensive coding.',
    technologies: [
      'React',
      'Vite',
      'Tailwind CSS',
      'Node.js',
      'Express',
      'MongoDB',
      'Python',
      'FastAPI',
      'Scikit-learn',
    ],
    detail:
      'The project explores a visual workflow for machine learning, connecting application development with model training and deployment.',
  },
  {
    id: 'patex',
    screenshot: '/media/patex.webp',
    repoUrl: 'https://github.com/guru669/patex',
    title: 'PATEX',
    description:
      'An internal manufacturing and packing management application for tracking production, worker output, packing, inventory and reports.',
    technologies: [
      'React',
      'Vite',
      'Tailwind CSS',
      'Node.js',
      'Express',
      'MongoDB',
    ],
    visibility: 'Internal application',
    detail:
      'The application brings manufacturing and packing records into a single management workflow. Internal data is not shown in this portfolio.',
  },
  {
    id: 'adb',
    screenshot: '/media/adb.webp',
    repoUrl: 'https://github.com/guru669/ADB-PROJECT-',
    title: 'ADB Student Portfolio',
    description:
      'An academic student portfolio and management system with registration, portfolio profiles, faculty dashboards and reporting.',
    technologies: [
      'React',
      'React Router',
      'Axios',
      'Node.js',
      'Express',
      'MongoDB',
    ],
    detail:
      'The application supports student portfolio management, role-based faculty and admin views, analytics and reporting. Source verified in the public repository; the hosted demo was not reachable during testing.',
  },
];
