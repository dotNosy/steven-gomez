/**
 * Content in ENGLISH.
 *
 * Published at /en/. Must have the same keys as content/es.js (the build fails otherwise).
 * `meta` fills the <head>: title, description and Open Graph (link previews).
 * Dates use "YYYY-MM"; `end: null` = present.
 * `**text**` is rendered bold (about.paragraphs only).
 * Variables: {name}, {initials}, {year} (current year), {years} (years of experience).
 */
export default {
  meta: {
    lang: "en",
    locale: "en-GB",
    title: "Steven Gómez Vinasco · Backend Developer",
    description:
      "Portfolio of Steven Gómez Vinasco, a Backend Developer based in Bilbao specialising in Java, Spring, APIs and microservices.",
    // Alt text for the share image (assets/og/og-en.png; regenerate with `npm run og`)
    imageAlt:
      "Steven Gómez Vinasco, Backend Developer in Bilbao: APIs and microservices",
  },

  profile: {
    name: "Steven Gómez Vinasco",
    initials: "SG",
    email: "steven.g.v.8@gmail.com",
    greeting: "Hi, I'm",
    role: "Backend Developer",
    tagline: "APIs · Microservices",
    location: "Bilbao, Spain",
    currentCompany: "BBVA Technology",
    // TODO: add your URLs. Empty values hide the icon.
    links: {
      github: "",
      linkedin: "",
    },
    // TODO: if you have an English CV, copy it to src/assets/cv/ and point `file` to it.
    cv: {
      file: "assets/cv/cv_steven_gomez.pdf",
      downloadName: "CV-Steven-Gomez.pdf",
      label: "PDF · 70 KB · Spanish",
      buttonText: "Download CV",
    },
    contactButton: "Get in touch",
  },

  sections: {
    about: { nav: "About", title: "About me" },
    experience: { nav: "Experience", title: "Professional experience" },
    skills: { nav: "Skills", title: "Technologies & tools" },
    projects: { nav: "Projects", title: "Featured projects" },
    contact: { nav: "Contact", title: "Contact" },
  },

  about: {
    paragraphs: [
      "Developer specialising in **Java**, with experience building and maintaining backend applications, services and APIs with **Spring**. I work with **gRPC microservices**, **REST** and **SOAP** APIs, transactional applications, SQL, JDBC and JPA.",
      "I care about quality: I write unit tests with **JUnit** and **Mockito** and API integration tests. I take part in **CI/CD** environments with Jenkins and GitHub Actions, covering integration, automation, deployment and monitoring.",
    ],
    facts: [
      { label: "Currently", value: "Backend Developer at BBVA Technology" },
      {
        label: "Experience",
        value: "{years}+ years of professional experience",
      },
      {
        label: "Education",
        value:
          "Advanced Vocational Training in Multiplatform Application Development (DAM)\n BSc in Computer Engineering (UNIR, in progress)",
      },
      { label: "Location", value: "Bilbao, Spain" },
    ],
    educationTitle: "Education",
  },

  experience: [
    {
      role: "Backend Developer — Payments",
      company: "BBVA Technology",
      location: "Bilbao, Spain",
      start: "2024-06",
      end: null,
      highlights: [
        "Development and maintenance of gRPC microservices in Java, with data access through JDBC and JPA.",
        "Transactional backend applications with Java and Spring.",
        "Middleware components and transactional process orchestrators with Java and Spring.",
        "Unit testing with JUnit and Mockito, and API integration testing with Insomnia.",
        "CI/CD pipelines with Jenkins and GitHub Actions; deployment and monitoring in production.",
        "GitHub Copilot as a development assistant.",
      ],
      stack: [
        "Java",
        "Spring",
        "gRPC",
        "JPA",
        "JDBC",
        "JUnit",
        "Mockito",
        "Jenkins",
        "GitHub Actions",
      ],
    },
    {
      role: "Backend Developer",
      company: "NTS Seidor",
      location: "Bilbao, Spain",
      start: "2021-08",
      end: "2022-05",
      highlights: [
        "REST and SOAP web services with Java/Axis2 and PHP.",
        "Management and development of SQL Server solutions.",
        "Service testing with SoapUI and API documentation with Swagger.",
        "Version control with Git (GitFlow), working in Scrum.",
      ],
      stack: [
        "Java",
        "Axis2",
        "PHP",
        "REST",
        "SOAP",
        "SQL Server",
        "Swagger",
        "Git",
      ],
    },
    {
      role: "Full Stack Web Developer",
      company: "Gistek-s",
      location: "Erandio, Spain",
      start: "2020-02",
      end: "2020-09",
      highlights: [
        "Web applications and APIs with Laravel.",
        "Design and maintenance of relational databases with SQL Server and MySQL.",
        "Web interfaces with Bootstrap and jQuery.",
        "Application deployment on AWS Elastic Beanstalk.",
      ],
      stack: [
        "Laravel",
        "PHP",
        "MySQL",
        "SQL Server",
        "Bootstrap",
        "jQuery",
        "AWS",
      ],
    },
    {
      role: "RPA Developer",
      company: "Accenture Outsourcing Service",
      location: "Bilbao, Spain",
      start: "2018-06",
      end: "2020-02",
      highlights: [
        "RPA automation with .NET, Selenium and SAP Scripting.",
        "Analysis, design and documentation of automated processes.",
        "Data integration with SSIS and reporting with SSRS.",
      ],
      stack: [".NET", "Selenium", "SAP Scripting", "SSIS", "SSRS"],
    },
  ],

  education: [
    {
      title: "BSc in Computer Engineering",
      center: "Universidad Internacional de La Rioja (UNIR)",
      start: "2022-10",
      end: null,
    },
    {
      title: "Higher Technician in Web Application Development",
      center: "CIFP Txurdinaga LHII · Bilbao",
      start: "2020-09",
      end: "2021-06",
    },
    {
      title: "Higher Technician in Cross-Platform Application Development",
      center: "Centro de Estudios Almi · Bilbao",
      start: "2017-09",
      end: "2019-06",
    },
    {
      title: "Technician in Microcomputer Systems and Networks",
      center: "Centro de Estudios Almi · Bilbao",
      start: "2016-09",
      end: "2017-06",
    },
  ],

  skills: [
    { category: "Languages", items: ["Java", "SQL", "PHP", ".NET"] },
    {
      category: "Backend & APIs",
      items: [
        "Spring",
        "gRPC",
        "REST",
        "SOAP",
        "Microservices",
        "JPA",
        "JDBC",
        "Axis2",
        "Laravel",
        "Swagger",
      ],
    },
    {
      category: "Databases & data",
      items: ["SQL Server", "Oracle SQL", "MySQL", "SSIS", "SSRS"],
    },
    {
      category: "Testing",
      items: ["JUnit", "Mockito", "Insomnia", "SoapUI", "Selenium"],
    },
    {
      category: "CI/CD & cloud",
      items: ["Jenkins", "GitHub Actions", "AWS Elastic Beanstalk"],
    },
    {
      category: "Tools & methodologies",
      items: ["GitFlow", "Scrum", "GitHub Copilot", "Claude Code"],
    },
    { category: "Frontend", items: ["Bootstrap", "jQuery"] },
  ],

  // TODO: replace these example projects with your own.
  projects: [
    {
      title: "Payments API with Spring Boot",
      description:
        "REST API to manage transactions with validation, JPA persistence and tests with JUnit and Mockito.",
      tags: ["Java", "Spring", "JPA", "JUnit"],
      demo: "",
      repo: "",
      example: true,
    },
    {
      title: "gRPC microservice",
      description:
        "gRPC service with Protobuf contracts, JDBC data access and a CI pipeline on GitHub Actions.",
      tags: ["Java", "gRPC", "GitHub Actions"],
      demo: "",
      repo: "",
      example: true,
    },
    {
      title: "This portfolio",
      description:
        "Personal site in vanilla HTML, CSS and JavaScript: mobile-first, accessible, multilingual and dependency-free.",
      tags: ["HTML", "CSS", "JavaScript"],
      demo: "",
      repo: "",
      example: true,
    },
  ],

  contact: {
    text: "Have a project or a role in mind? Drop me a line and I'll get back to you as soon as I can.",
  },

  footer: {
    text: "© {year} {name} · Built with vanilla HTML, CSS and JavaScript.",
  },

  // 404 error page (address that does not exist)
  notFound: {
    title: "Page not found",
    text: "The page you are looking for doesn't exist or has moved.",
    home: "Back to home",
  },

  ui: {
    skipLink: "Skip to content",
    brandLabel: "{initials} · {name}, go to top",
    navLabel: "Main",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    themeToDark: "Switch to dark theme",
    themeToLight: "Switch to light theme",
    languageLabel: "Language",
    present: "Present",
    year: ["year", "years"],
    month: ["month", "months"],
    and: "and",
    techList: "Technologies",
    filtersLabel: "Filter projects by technology",
    filterAll: "All",
    noProjects: "No projects use that technology.",
    exampleBadge: "Example",
    demo: "Live demo",
    code: "Code",
    social: { github: "GitHub", linkedin: "LinkedIn" },
  },
};
