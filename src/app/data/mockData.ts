export const mockJobs = [
  {
    id: "1",
    title: "Senior Frontend Developer",
    company: "TechCorp Inc.",
    location: "San Francisco, CA",
    employmentType: "Full-time",
    salary: "$120k - $160k",
    postedDate: "2 days ago",
    description: "We are looking for an experienced Frontend Developer to join our dynamic team. You will be responsible for developing and implementing user interface components using React and related technologies.",
    requirements: [
      "5+ years of experience with React and TypeScript",
      "Strong understanding of modern web technologies",
      "Experience with state management libraries (Redux, MobX)",
      "Excellent problem-solving skills",
      "Bachelor's degree in Computer Science or related field"
    ],
    responsibilities: [
      "Develop new user-facing features using React.js",
      "Build reusable components and front-end libraries",
      "Translate designs and wireframes into high-quality code",
      "Optimize components for maximum performance",
      "Collaborate with backend developers and designers"
    ],
    deadline: "2026-06-15",
    category: "Engineering"
  },
  {
    id: "2",
    title: "Product Manager",
    company: "InnovateLabs",
    location: "New York, NY",
    employmentType: "Full-time",
    salary: "$130k - $180k",
    postedDate: "1 week ago",
    description: "Join our product team to drive the vision and strategy for our flagship products. You'll work closely with engineering, design, and marketing teams.",
    requirements: [
      "3+ years of product management experience",
      "Strong analytical and problem-solving skills",
      "Experience with agile methodologies",
      "Excellent communication skills",
      "MBA or equivalent experience preferred"
    ],
    responsibilities: [
      "Define product vision and roadmap",
      "Gather and prioritize product requirements",
      "Work closely with engineering to deliver products",
      "Analyze market trends and competition",
      "Drive product launches and go-to-market strategies"
    ],
    deadline: "2026-06-20",
    category: "Product"
  },
  {
    id: "3",
    title: "UX/UI Designer",
    company: "DesignStudio",
    location: "Remote",
    employmentType: "Full-time",
    salary: "$90k - $130k",
    postedDate: "3 days ago",
    description: "We're seeking a talented UX/UI Designer to create amazing user experiences. You'll be involved in every aspect of the product development process.",
    requirements: [
      "4+ years of UX/UI design experience",
      "Proficiency in Figma and Adobe Creative Suite",
      "Strong portfolio demonstrating design skills",
      "Understanding of user-centered design principles",
      "Experience with design systems"
    ],
    responsibilities: [
      "Create wireframes, prototypes, and high-fidelity designs",
      "Conduct user research and usability testing",
      "Collaborate with product and engineering teams",
      "Maintain and evolve design systems",
      "Present design concepts to stakeholders"
    ],
    deadline: "2026-06-10",
    category: "Design"
  },
  {
    id: "4",
    title: "Data Scientist",
    company: "DataCo",
    location: "Boston, MA",
    employmentType: "Full-time",
    salary: "$140k - $190k",
    postedDate: "5 days ago",
    description: "Join our data science team to build machine learning models and derive insights from complex datasets.",
    requirements: [
      "PhD or Master's in Computer Science, Statistics, or related field",
      "5+ years of experience in data science",
      "Proficiency in Python, R, and SQL",
      "Experience with ML frameworks (TensorFlow, PyTorch)",
      "Strong statistical and analytical skills"
    ],
    responsibilities: [
      "Develop and deploy machine learning models",
      "Analyze large datasets to extract insights",
      "Collaborate with cross-functional teams",
      "Present findings to stakeholders",
      "Mentor junior data scientists"
    ],
    deadline: "2026-06-25",
    category: "Data Science"
  },
  {
    id: "5",
    title: "DevOps Engineer",
    company: "CloudSystems",
    location: "Seattle, WA",
    employmentType: "Full-time",
    salary: "$110k - $150k",
    postedDate: "1 day ago",
    description: "We're looking for a DevOps Engineer to help build and maintain our cloud infrastructure and deployment pipelines.",
    requirements: [
      "3+ years of DevOps experience",
      "Strong knowledge of AWS/GCP/Azure",
      "Experience with Docker and Kubernetes",
      "Proficiency in scripting (Python, Bash)",
      "Experience with CI/CD tools (Jenkins, GitLab CI)"
    ],
    responsibilities: [
      "Design and implement CI/CD pipelines",
      "Manage cloud infrastructure",
      "Automate deployment processes",
      "Monitor system performance and reliability",
      "Collaborate with development teams"
    ],
    deadline: "2026-06-18",
    category: "Engineering"
  },
  {
    id: "6",
    title: "Marketing Manager",
    company: "GrowthHub",
    location: "Austin, TX",
    employmentType: "Full-time",
    salary: "$95k - $130k",
    postedDate: "4 days ago",
    description: "Lead our marketing initiatives and drive growth through innovative campaigns and strategies.",
    requirements: [
      "5+ years of marketing experience",
      "Experience with digital marketing and SEO",
      "Strong analytical skills",
      "Excellent communication and leadership skills",
      "Bachelor's degree in Marketing or related field"
    ],
    responsibilities: [
      "Develop and execute marketing strategies",
      "Manage marketing team and budgets",
      "Analyze campaign performance",
      "Collaborate with sales and product teams",
      "Drive brand awareness and customer acquisition"
    ],
    deadline: "2026-06-22",
    category: "Marketing"
  }
];

export const mockCompanies = [
  { name: "TechCorp Inc.", jobs: 23, industry: "Technology" },
  { name: "InnovateLabs", jobs: 15, industry: "Software" },
  { name: "DesignStudio", jobs: 8, industry: "Design" },
  { name: "DataCo", jobs: 12, industry: "Analytics" },
  { name: "CloudSystems", jobs: 19, industry: "Cloud Services" },
  { name: "GrowthHub", jobs: 10, industry: "Marketing" }
];

export const mockCategories = [
  { name: "Engineering", count: 145 },
  { name: "Design", count: 68 },
  { name: "Product", count: 42 },
  { name: "Marketing", count: 89 },
  { name: "Sales", count: 53 },
  { name: "Data Science", count: 37 }
];

export const mockStats = {
  totalJobs: 5234,
  totalCompanies: 1847,
  totalApplicants: 89432
};
