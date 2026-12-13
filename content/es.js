/**
 * Contenido en ESPAÑOL (idioma por defecto: se publica en la raíz /).
 *
 * Todos los idiomas (content/<lang>.js) deben tener las mismas claves que este
 * archivo; si no, `npm run build` falla y dice qué falta.
 * `meta` rellena el <head>: título, descripción, Open Graph (vista previa al compartir).
 *
 * - Fechas en formato "AAAA-MM"; `end: null` = actualidad.
 * - `**texto**` se muestra en negrita (solo en about.paragraphs).
 * - Variables disponibles en textos: {name}, {initials}, {year} (año actual), {years} (años de experiencia).
 */
export default {
  meta: {
    lang: "es",
    locale: "es-ES",
    title: "Steven Gómez Vinasco · Backend Developer",
    description:
      "Portfolio de Steven Gómez Vinasco, Backend Developer en Bilbao especializado en Java, Spring, APIs y microservicios.",
    // Texto alternativo de la imagen para compartir (assets/og/og-es.png; se regenera con `npm run og`)
    imageAlt: "Steven Gómez Vinasco, Backend Developer en Bilbao: Java, APIs y microservicios",
  },

  profile: {
    name: "Steven Gómez Vinasco",
    initials: "SG",
    email: "steven.g.v.8@gmail.com",
    greeting: "Hola, soy",
    role: "Backend Developer",
    tagline: "Java · APIs · Microservicios",
    location: "Bilbao, España",
    currentCompany: "BBVA Technology",
    // TODO: añade tus URLs. Si se dejan vacías, el icono no se muestra.
    links: {
      github: "",
      linkedin: "",
    },
    // CV aportado por el usuario (no se genera desde la web).
    // Si `file` queda vacío, el botón de descarga no se muestra.
    cv: {
      file: "assets/cv/cv_steven_gomez.pdf",
      downloadName: "CV-Steven-Gomez.pdf",
      label: "PDF · 70 KB",
      buttonText: "Descargar CV",
    },
    contactButton: "Contactar",
  },

  // El orden define la numeración (01., 02., …) y el orden del menú.
  sections: {
    about: { nav: "Sobre mí", title: "Sobre mí" },
    experience: { nav: "Experiencia", title: "Experiencia profesional" },
    skills: { nav: "Tecnologías", title: "Tecnologías y herramientas" },
    projects: { nav: "Proyectos", title: "Proyectos destacados" },
    contact: { nav: "Contacto", title: "Contacto" },
  },

  about: {
    paragraphs: [
      "Desarrollador especializado en **Java**, con experiencia en desarrollo y mantenimiento de aplicaciones backend, servicios y APIs con **Spring**. Trabajo con **microservicios gRPC**, APIs **REST** y **SOAP**, aplicaciones transaccionales, SQL, JDBC y JPA.",
      "Me importa la calidad: desarrollo pruebas unitarias con **JUnit** y **Mockito** y pruebas de integración de APIs. Participo en entornos **CI/CD** con Jenkins y GitHub Actions, en procesos de integración, automatización, despliegue y monitorización.",
    ],
    facts: [
      { label: "Actualmente", value: "Backend Developer en BBVA Technology" },
      { label: "Experiencia", value: "Más de {years} años de experiencia profesional" },
      { label: "Formación", value: "Grado en Ingeniería Informática (UNIR, en curso)" },
      { label: "Ubicación", value: "Bilbao, España" },
    ],
    educationTitle: "Formación",
  },

  experience: [
    {
      role: "Backend Developer — Medios de pago",
      company: "BBVA Technology",
      location: "Bilbao, España",
      start: "2024-06",
      end: null,
      highlights: [
        "Desarrollo y mantenimiento de microservicios gRPC con Java, con acceso a datos mediante JDBC y JPA.",
        "Aplicaciones backend transaccionales con Java y Spring.",
        "Componentes middleware y orquestadores de procesos transaccionales con Java y Spring.",
        "Pruebas unitarias con JUnit y Mockito, y pruebas de integración de APIs con Insomnia.",
        "Procesos CI/CD con Jenkins y GitHub Actions; despliegue y monitorización en producción.",
        "Uso de GitHub Copilot como asistencia al desarrollo.",
      ],
      stack: ["Java", "Spring", "gRPC", "JPA", "JDBC", "JUnit", "Mockito", "Jenkins", "GitHub Actions"],
    },
    {
      role: "Backend Developer",
      company: "NTS Seidor",
      location: "Bilbao, España",
      start: "2021-08",
      end: "2022-05",
      highlights: [
        "Servicios web REST y SOAP con Java/Axis2 y PHP.",
        "Gestión y desarrollo de soluciones sobre SQL Server.",
        "Pruebas de servicios con SoapUI y documentación de APIs con Swagger.",
        "Control de versiones con Git (GitFlow) y trabajo con Scrum.",
      ],
      stack: ["Java", "Axis2", "PHP", "REST", "SOAP", "SQL Server", "Swagger", "Git"],
    },
    {
      role: "Full Stack Web Developer",
      company: "Gistek-s",
      location: "Erandio, España",
      start: "2020-02",
      end: "2020-09",
      highlights: [
        "Aplicaciones web y APIs con Laravel.",
        "Diseño y mantenimiento de bases de datos relacionales con SQL Server y MySQL.",
        "Interfaces web con Bootstrap y jQuery.",
        "Despliegue de aplicaciones en AWS Elastic Beanstalk.",
      ],
      stack: ["Laravel", "PHP", "MySQL", "SQL Server", "Bootstrap", "jQuery", "AWS"],
    },
    {
      role: "RPA Developer",
      company: "Accenture Outsourcing Service",
      location: "Bilbao, España",
      start: "2018-06",
      end: "2020-02",
      highlights: [
        "Automatización RPA con .NET, Selenium y SAP Scripting.",
        "Análisis, diseño y documentación de procesos automatizados.",
        "Integración de datos con SSIS e informes con SSRS.",
      ],
      stack: [".NET", "Selenium", "SAP Scripting", "SSIS", "SSRS"],
    },
  ],

  education: [
    {
      title: "Grado en Ingeniería Informática",
      center: "Universidad Internacional de La Rioja (UNIR)",
      start: "2022-10",
      end: null,
    },
    {
      title: "Técnico Superior en Desarrollo de Aplicaciones Web",
      center: "CIFP Txurdinaga LHII · Bilbao",
      start: "2020-09",
      end: "2021-06",
    },
    {
      title: "Técnico Superior en Desarrollo de Aplicaciones Multiplataforma",
      center: "Centro de Estudios Almi · Bilbao",
      start: "2017-09",
      end: "2019-06",
    },
    {
      title: "Técnico en Sistemas Microinformáticos y Redes",
      center: "Centro de Estudios Almi · Bilbao",
      start: "2016-09",
      end: "2017-06",
    },
  ],

  skills: [
    { category: "Lenguajes", items: ["Java", "SQL", "PHP", ".NET"] },
    { category: "Backend y APIs", items: ["Spring", "gRPC", "REST", "SOAP", "Microservicios", "JPA", "JDBC", "Axis2", "Laravel", "Swagger"] },
    { category: "Bases de datos y datos", items: ["SQL Server", "MySQL", "SSIS", "SSRS"] },
    { category: "Testing", items: ["JUnit", "Mockito", "Insomnia", "SoapUI", "Selenium"] },
    { category: "CI/CD y cloud", items: ["Jenkins", "GitHub Actions", "AWS Elastic Beanstalk"] },
    { category: "Herramientas y metodologías", items: ["Git", "GitFlow", "Scrum", "GitHub Copilot", "SAP Scripting"] },
    { category: "Frontend", items: ["Bootstrap", "jQuery"] },
  ],

  /**
   * TODO: sustituye estos proyectos de ejemplo por los tuyos.
   * Mientras `example: true`, la tarjeta muestra la etiqueta de ejemplo.
   * `demo` y `repo` vacíos ocultan el enlace correspondiente.
   */
  projects: [
    {
      title: "API de pagos con Spring Boot",
      description: "API REST para gestionar transacciones con validación, persistencia JPA y tests con JUnit y Mockito.",
      tags: ["Java", "Spring", "JPA", "JUnit"],
      demo: "",
      repo: "",
      example: true,
    },
    {
      title: "Microservicio gRPC",
      description: "Servicio gRPC con contratos Protobuf, acceso a datos con JDBC y pipeline de CI en GitHub Actions.",
      tags: ["Java", "gRPC", "GitHub Actions"],
      demo: "",
      repo: "",
      example: true,
    },
    {
      title: "Este portfolio",
      description: "Web personal en HTML, CSS y JavaScript vanilla: mobile-first, accesible, multidioma y sin dependencias.",
      tags: ["HTML", "CSS", "JavaScript"],
      demo: "",
      repo: "",
      example: true,
    },
  ],

  contact: {
    text: "¿Tienes un proyecto o una oferta en mente? Escríbeme y te respondo lo antes posible.",
  },

  footer: {
    text: "© {year} {name} · Hecho con HTML, CSS y JavaScript vanilla.",
  },

  // Página de error 404 (dirección que no existe)
  notFound: {
    title: "Página no encontrada",
    text: "La página que buscas no existe o ha cambiado de dirección.",
    home: "Volver al inicio",
  },

  // Microtextos de la interfaz y de accesibilidad (lectores de pantalla)
  ui: {
    skipLink: "Saltar al contenido",
    brandLabel: "{initials} · {name}, ir al inicio",
    navLabel: "Principal",
    menuOpen: "Abrir menú",
    menuClose: "Cerrar menú",
    themeToDark: "Cambiar a tema oscuro",
    themeToLight: "Cambiar a tema claro",
    languageLabel: "Idioma",
    present: "Actualidad",
    year: ["año", "años"],
    month: ["mes", "meses"],
    and: "y",
    techList: "Tecnologías",
    filtersLabel: "Filtrar proyectos por tecnología",
    filterAll: "Todos",
    noProjects: "No hay proyectos con esa tecnología.",
    exampleBadge: "Ejemplo",
    demo: "Ver demo",
    code: "Código",
    social: { github: "GitHub", linkedin: "LinkedIn" },
  },
};
