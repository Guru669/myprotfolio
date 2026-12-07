export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  detail: string;
  screenshot?: string;
  repoUrl?: string;
  demoUrl?: string;
  visibility?: string;
}
export interface Skill {
  name: string;
  category: string;
  primary?: boolean;
  proficiency?: number;
}
export interface Contribution {
  date: string;
  contributionCount: number;
  contributionLevel: string;
}
export interface Repository {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  private: boolean;
}
