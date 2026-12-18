# Live Test Log - 03-career-research

## 1. Frontend role with React skills
- **Status:** 200 (expected 200) - PASS
- **Request:**
```json
{
  "targetRole": "Frontend Developer",
  "currentSkills": [
    "HTML",
    "CSS",
    "JavaScript",
    "React"
  ],
  "experienceLevel": "Fresher",
  "location": "India"
}
```
- **Response:**
```json
{
  "response": "1. Current Market Requirements\nAccording to 2026 hiring trends in India for entry-level Frontend Developer roles, employers actively screen for a solid foundation in semantic HTML5, CSS3 (including Flexbox, CSS Grid, and responsive design), and vanilla JavaScript ES6+ (such as closures, promises, async/await, and DOM manipulation). React is widely established as the primary framework standard for product companies, startups, and service firms. Additional critical expectations include version control via Git and GitHub, consuming REST APIs, basic state management, responsive web development, and browser debugging tools. TypeScript and server-side frameworks like Next.js are increasingly expected or considered strong differentiators for modern codebases. Note: Salary data was not found in the search results.\n\n2. Existing Strengths\nThe student profile indicates existing proficiency in HTML, CSS, JavaScript, and React. These form the core baseline required to clear initial screening rounds and understand component-driven architecture.\n\n3. Skill Gaps and Priorities\n- High Priority: TypeScript (basic interfaces and types) and asynchronous data fetching/REST API integration patterns (handling loading states, error boundaries, and JSON payloads).\n- Medium Priority: Advanced React hooks/state management patterns (such as Redux Toolkit, Zustand, or React Query) and responsive production-depth CSS layout without heavy reliance on component libraries.\n- Low Priority: Meta-frameworks like Next.js App Router and frontend testing libraries, which are valuable next-steps after mastering core React and TypeScript.\n\n4. Learning Roadmap\n- Week 1: Advanced JavaScript & Asynchronous Operations. Focus on ES6+ internals, the event loop, Promises, async/await, error handling, and robust REST API integration using fetch.\n- Week 2: TypeScript Fundamentals for React. Learn basic static typing, interfaces, type aliases, generics, and how to type component props and state cleanly.\n- Week 3: State Management & API Data Handling. Master advanced React hooks (useContext, useReducer) and lightweight state or data-fetching libraries like React Query or Zustand.\n- Week 4: Production Polish & Portfolio Readiness. Implement responsive design using CSS Flexbox and Grid, handle accessibility attributes, and deploy clean, documented projects to GitHub.\n\n5. Project Recommendations\n- Project 1: Dynamic Dashboard with REST API Integration. Build an analytics or tracking dashboard that fetches data from a public API, displays interactive charts or cards, includes search/filter features, and handles loading and error states gracefully.\n- Project 2: E-commerce Storefront with State Management. Develop a multi-page or view shop using React, TypeScript, and state management (such as Zustand or React Query) to handle cart additions, local storage persistence, and a responsive checkout form.\n\n6. Sources\nhttps://resumepakad.me/blog/frontend-developer-skills-for-freshers\nhttps://academy.kspl.tech/skills/frontend-developer\nhttps://knok.work/blog/frontend-engineer-skills-and-roadmap-india.html\nhttps://navigoacademy.com/web-developer-salary-for-freshers-in-india-skills-jobs-growth-guide\nhttps://jobs.dailypharmajobs.in/razorpay-recruitment-2026-frontend-engineer-bangalore"
}
```

## 2. Backend role with Node.js skills
- **Status:** 200 (expected 200) - PASS
- **Request:**
```json
{
  "targetRole": "Backend Developer",
  "currentSkills": [
    "JavaScript",
    "Node.js",
    "Express",
    "MongoDB"
  ],
  "experienceLevel": "Fresher",
  "location": "India"
}
```
- **Response:**
```json
{
  "response": "1. Current Market Requirements\nBased on recent job market insights for fresher backend developer roles in India, employers expect candidates to demonstrate competence across foundational backend engineering pillars. According to FresherHub (2026) and Internshala hiring data, the core requirements include JavaScript/Node.js proficiency, REST API design using frameworks like Express, version control with Git and GitHub, and authentication/authorization implementations (such as JWT). Additionally, database familiarity—specifically relational databases like PostgreSQL alongside NoSQL databases like MongoDB—is heavily screened. Production engineering competencies such as basic automated testing, Docker containerization, and cloud deployment represent vital differentiators that elevate a fresher's readiness score.\n\n2. Existing Strengths\nThe student already possesses a strong baseline foundation for modern JavaScript backend development:\n- JavaScript (Core language proficiency)\n- Node.js (Server-side runtime environment)\n- Express (Web framework for building REST APIs)\n- MongoDB (NoSQL database management)\n\n3. Skill Gaps and Priorities\nTo bridge the gap from a basic MERN stack hobbyist to a production-ready fresher candidate in India, the priorities are categorized below:\n- High Priority Gaps: Relational databases / SQL (PostgreSQL), Authentication & Authorization depth (JWT/OAuth2), Git & Version Control workflows (branching, pull requests), and Production deployment (deploying services to cloud/PaaS providers).\n- Medium Priority Gaps: Automated testing (Jest/Mocha), Input validation, and Basic Docker containerization.\n- Low Priority Gaps: Advanced system design fundamentals and message queues (Kafka/RabbitMQ).\n\n4. Learning Roadmap\n- Week 1: Git, GitHub, and Relational Database Integration\n  - Master Git commands, branching strategies, and collaborative workflows on GitHub.\n  - Learn SQL fundamentals, write complex queries, and integrate PostgreSQL alongside or in place of MongoDB in an Express application.\n- Week 2: Advanced REST APIs, Authentication, and Validation\n  - Implement secure user authentication using JWT and password hashing (bcrypt).\n  - Add robust request validation (e.g., using Joi or Express-Validator) and centralized error handling middleware.\n- Week 3: Testing and Containerization Basics\n  - Write unit and integration tests for Express routes using Jest and Supertest.\n  - Learn basic Docker concepts, write a Dockerfile for the Node.js application, and containerize the service alongside its database.\n- Week 4: Production Deployment and Portfolio Polish\n  - Deploy the production-ready backend service to a cloud platform (such as Render, Railway, or AWS free tier).\n  - Clean up GitHub repositories, write comprehensive README files with API documentation, and position project artifacts effectively for resume screening.\n\n5. Project Recommendations\n- Project 1: E-Commerce Order & Inventory Management REST API\n  - Build a robust backend using Node.js, Express, and PostgreSQL with proper relational schema design (Users, Products, Orders). Include JWT authentication, role-based access control (Admin vs. Customer), input validation, and Jest unit tests.\n- Project 2: Real-time Task Collaboration Board Backend\n  - Create a backend service utilizing Node.js, Express, and MongoDB that supports secure workspace creation, task management, and deployment via Docker onto a cloud provider, complete with a professional GitHub README and API test documentation.\n\n6. Sources\nhttps://fresherhub.app/roles/backend-developer\nhttps://academy.kspl.tech/skills/backend-developer-java\nhttps://internshala.com/jobs/it-backend-developer-fresher-jobs\nhttps://www.tusharagrawal.in/blog/software-developer-job-india-2026\nhttps://insideedge.club/roadmaps/backend-developer"
}
```

## 3. AI Engineer with empty skills array
- **Status:** 200 (expected 200) - PASS
- **Request:**
```json
{
  "targetRole": "AI Engineer",
  "currentSkills": [],
  "experienceLevel": "Fresher",
  "location": "India"
}
```
- **Response:**
```json
{
  "response": "1. Current Market Requirements\nAccording to current industry hiring data and job postings in India, modern AI Engineering roles focus primarily on building applications on top of frontier models rather than training neural networks from scratch. According to Koenig AI Academy (2026), Indian employers screen for working fluency with LLM APIs (OpenAI, Anthropic Claude, Google Gemini), Retrieval-Augmented Generation (chunking, embeddings, vector stores like Pinecone or pgvector), agentic patterns (tool use, multi-step orchestration), and evaluation harnesses. Furthermore, data from FacePrep (2026) indicates that fresher AI engineer roles require production-grade Python (API integration, asynchronous patterns, and basic backend development with FastAPI or Flask), LLM frameworks like LangChain or LlamaIndex, vector databases, and prompt engineering. Regarding compensation, WinInLife Academy reports that generalist AI/ML fresher salaries in India range between ₹6–12 LPA, while specialized entry-level Generative AI / LLM roles range from ₹8–12 LPA.\n\n2. Existing Strengths\nThe student profile indicates \"None listed (complete beginner)\". This means the candidate is starting entirely from scratch with no prior exposure to programming, Python, or machine learning concepts.\n\n3. Skill Gaps and Priorities\n- High Priority Gaps: Python programming fundamentals (variables, functions, data structures, classes, and error handling), HTTP requests, JSON parsing, and basic backend API integration using FastAPI.\n- Medium Priority Gaps: Generative AI concepts, working with LLM APIs (OpenAI/Gemini), prompt engineering, and basic vector database and RAG workflows (LangChain, embeddings, Chroma/FAISS).\n- Low Priority Gaps: Advanced agentic orchestration (LangGraph, MCP), evaluation harnesses, guardrails, and production MLOps deployment tools.\n\n4. Learning Roadmap\nWeek 1: Python Programming Foundations\n- Focus: Core Python syntax, data types, control flow, functions, file handling, and basic object-oriented programming. Build simple command-line scripts to reinforce logic.\n\nWeek 2: APIs, Web Services, and FastAPI\n- Focus: Understanding HTTP requests, REST APIs, JSON data structures, and asynchronous programming. Build a small custom FastAPI application that handles GET and POST requests.\n\nWeek 3: LLM APIs and Prompt Engineering\n- Focus: Registering for API keys (OpenAI or Google Gemini), understanding system prompts, context windows, tokenization, and temperature settings. Write Python scripts to query models programmatically.\n\nWeek 4: Retrieval-Augmented Generation (RAG) Basics\n- Focus: Introduction to vector embeddings, splitting text into chunks, storing vectors in a local vector database (such as Chroma or FAISS), and using LangChain to retrieve context and answer queries from a custom text file.\n\n5. Project Recommendations\n- Project 1: Personal Knowledge Q&A Assistant (A Python command-line tool that ingests a local text document, creates vector embeddings using an open-source or API embedding model, stores them in a local vector store, and allows users to query the document using an LLM).\n- Project 2: FastAPI LLM Wrapper with Rate Limiting and Logging (A backend API built with FastAPI that accepts user prompts via a REST endpoint, applies a custom system prompt template, forwards it to an LLM API, and logs the response history locally).\n\n6. Sources\nhttps://academy.kspl.tech/skills/ai-engineer\nhttps://aiiispune.org/blogs/how-ai-engineers-are-hired-india-2026\nhttps://faceprep.in/article/ai-engineer-vs-data-scientist-vs-ml-engineer-indian-fresher-2026\nhttps://wininlifeacademy.com/ai-jobs-for-freshers-in-india\nhttps://prokopi.in/guides/ai-engineer-qualifications"
}
```

## 4. Different target location + Bonus weeksAvailable
- **Status:** 200 (expected 200) - PASS
- **Request:**
```json
{
  "targetRole": "Backend Developer",
  "currentSkills": [
    "Python",
    "SQL"
  ],
  "experienceLevel": "Junior",
  "location": "Germany",
  "weeksAvailable": 6
}
```
- **Response:**
```json
{
  "response": "1. Current Market Requirements\nBased on search findings for Junior Backend Developers in Germany, employers frequently look for proficiency in backend programming languages like Python (specifically frameworks such as FastAPI or Django) or Java (Spring Boot), combined with a solid foundation in SQL databases (PostgreSQL or MySQL). Essential tooling and concepts include Git for version control, RESTful API design principles, containerization basics using Docker, and automated testing (unit and integration testing). In addition, many German market listings mention collaborative tools like Jira, and require basic knowledge of cloud platforms or foundational web security practices. Note that salary data was not found in the search results.\n\n2. Existing Strengths\nThe student already possesses Python and SQL. These form a vital baseline for a junior backend profile in Germany, especially given that Python frameworks (like FastAPI and Django) are prominent among startups and data-driven companies, and SQL is a non-negotiable database requirement for backend engineering roles.\n\n3. Skill Gaps and Priorities\n- High Priority: Web framework mastery (FastAPI or Django for Python), RESTful API design (HTTP methods, status codes, request/response lifecycle), and Git workflow (branching, merging, pull requests).\n- Medium Priority: Containerization with Docker, basic unit and integration testing frameworks (pytest), and understanding web security fundamentals (authentication and hashing).\n- Low Priority: Advanced cloud platforms (AWS/GCP orchestration) and message brokers, which are typically expected at higher seniority levels or larger enterprises.\n\n4. Learning Roadmap\nWeek 1: Python Web Framework Foundations. Focus on learning either FastAPI or Django, routing, request parsing, and response formatting.\nWeek 2: RESTful API Design & Advanced SQL. Build CRUD endpoints, study HTTP status codes, design clean URL structures, and practice writing complex SQL queries and migrations.\nWeek 3: Testing and Quality Assurance. Learn writing unit and integration tests using pytest, and practice test-driven development concepts for backend endpoints.\nWeek 4: Version Control and Collaborative Workflows. Master Git branching strategies, pull requests, code reviews, and resolving merge conflicts.\nWeek 5: Containerization with Docker. Learn how to containerize a Python backend application, write Dockerfiles, and orchestrate local development using Docker Compose alongside a database service.\nWeek 6: Capstone Integration and Portfolio Polish. Build a complete end-to-end backend project incorporating the skills learned, write a clean README file, and prepare the repository for potential employers.\n\n5. Project Recommendations\n- Project 1: Task Management REST API with FastAPI and PostgreSQL. Build a fully documented API featuring user authentication, CRUD operations for tasks, and input validation using Pydantic, packaged and run inside Docker containers.\n- Project 2: E-commerce Inventory Micro-Service. Create an inventory tracking application using Python and SQL that handles transactions safely, implements unit tests with pytest, and includes complete API documentation and a Docker Compose setup.\n\n6. Sources\nhttps://www.wahresume.com/career-guides/junior-backend-software-engineer-resume-examples\nhttps://nexatalent.de/blog/backend-developer-gehalt-deutschland-2026\nhttps://www.stepstone.de/jobs/junior-backend-developer/in-berlin\nhttps://www.stepstone.de/jobs/junior-backend-developer/in-westdeutschland\nhttps://dev.to/piotr-get-talent/essential-tech-stack-2026-what-every-junior-developer-must-master-20dh"
}
```

## 5. Missing targetRole (expect HTTP 400)
- **Status:** 400 (expected 400) - PASS
- **Request:**
```json
{
  "currentSkills": [
    "JavaScript"
  ],
  "experienceLevel": "Fresher",
  "location": "India"
}
```
- **Response:**
```json
{
  "error": "Invalid career analysis request.",
  "details": [
    "targetRole: targetRole must be a non-empty string"
  ]
}
```

## Server & Tool Execution Logs
```text
[03-career-research] Server listening on http://localhost:3003 (model: gemini-3.5-flash-lite)
----- request 1: POST /career/analyze -----
[03-career-research][TOOL START] {
  name: 'tavily_search',
  input: '{"query":"Frontend Developer skills requirements fresher India 2026"}'
}
[03-career-research][TOOL CALL] {
  name: 'tavily_search',
  args: {
    query: 'Frontend Developer skills requirements fresher India 2026'
  }
}
[03-career-research][TOOL RESULT] { name: 'tavily_search', status: 'success', urlCount: 5 }
    url: https://resumepakad.me/blog/frontend-developer-skills-for-freshers
    url: https://academy.kspl.tech/skills/frontend-developer
    url: https://knok.work/blog/frontend-engineer-skills-and-roadmap-india.html
    url: https://navigoacademy.com/web-developer-salary-for-freshers-in-india-skills-jobs-growth-guide
    url: https://jobs.dailypharmajobs.in/razorpay-recruitment-2026-frontend-engineer-bangalore
----- request 2: POST /career/analyze -----
[03-career-research][TOOL START] {
  name: 'tavily_search',
  input: '{"query":"Backend Developer skills requirements Fresher India 2026"}'
}
[03-career-research][TOOL CALL] {
  name: 'tavily_search',
  args: { query: 'Backend Developer skills requirements Fresher India 2026' }
}
[03-career-research][TOOL RESULT] { name: 'tavily_search', status: 'success', urlCount: 5 }
    url: https://fresherhub.app/roles/backend-developer
    url: https://academy.kspl.tech/skills/backend-developer-java
    url: https://internshala.com/jobs/it-backend-developer-fresher-jobs
    url: https://www.tusharagrawal.in/blog/software-developer-job-india-2026
    url: https://insideedge.club/roadmaps/backend-developer
----- request 3: POST /career/analyze -----
[03-career-research][TOOL START] {
  name: 'tavily_search',
  input: '{"query":"AI Engineer skills requirements fresher India 2026"}'
}
[03-career-research][TOOL CALL] {
  name: 'tavily_search',
  args: { query: 'AI Engineer skills requirements fresher India 2026' }
}
[03-career-research][TOOL RESULT] { name: 'tavily_search', status: 'success', urlCount: 5 }
    url: https://academy.kspl.tech/skills/ai-engineer
    url: https://aiiispune.org/blogs/how-ai-engineers-are-hired-india-2026
    url: https://faceprep.in/article/ai-engineer-vs-data-scientist-vs-ml-engineer-indian-fresher-2026
    url: https://wininlifeacademy.com/ai-jobs-for-freshers-in-india
    url: https://prokopi.in/guides/ai-engineer-qualifications
----- request 4: POST /career/analyze -----
[03-career-research][TOOL START] {
  name: 'tavily_search',
  input: '{"query":"Junior Backend Developer skills requirements Germany 2026"}'
}
[03-career-research][TOOL CALL] {
  name: 'tavily_search',
  args: {
    query: 'Junior Backend Developer skills requirements Germany 2026'
  }
}
[03-career-research][TOOL RESULT] { name: 'tavily_search', status: 'success', urlCount: 5 }
    url: https://www.wahresume.com/career-guides/junior-backend-software-engineer-resume-examples
    url: https://nexatalent.de/blog/backend-developer-gehalt-deutschland-2026
    url: https://www.stepstone.de/jobs/junior-backend-developer/in-berlin
    url: https://www.stepstone.de/jobs/junior-backend-developer/in-westdeutschland
    url: https://dev.to/piotr-get-talent/essential-tech-stack-2026-what-every-junior-developer-must-master-20dh
----- request 5: POST /career/analyze -----
```

## 6. Search failure: Tavily key is invalid
- **Status:** 200 (expected 200) - PASS
- **Request:**
```json
{
  "targetRole": "Frontend Developer",
  "currentSkills": [
    "HTML",
    "CSS",
    "JavaScript",
    "React"
  ],
  "experienceLevel": "Fresher",
  "location": "India"
}
```
- **Response:**
```json
{
  "response": "1. Current Market Requirements\nDue to a search tool authentication failure (Error 401: Unauthorized), no live web search results could be retrieved for current Frontend Developer requirements in India for freshers. Consequently, specific market statistics, salary data, and external source URLs cannot be provided. However, general industry standards for a fresher Frontend Developer in India typically expect proficiency in HTML, CSS, JavaScript ES6+, a core modern framework (like React), version control (Git/GitHub), responsive design, and basic state management or API integration. Note that this summary is based on general industry norms rather than fresh search evidence, and a small search sample (or failed search) does not represent the entire job market.\n\n2. Existing Strengths\nBased on your profile, you possess a solid foundation in core web technologies:\n- HTML: Understanding of semantic markup and document structure.\n- CSS: Styling basics, layout modules, and responsive styling principles.\n- JavaScript: Core language fundamentals, ES6+ features, and DOM manipulation.\n- React: Component-based architecture, props, state management, and basic hooks.\n\n3. Skill Gaps and Priorities\nTo transition from a fresher with basic skills to a competitive candidate, you should address the following gaps tailored to your experience level:\n- High Priority: Version control (Git and GitHub workflows) and RESTful API integration (fetching data, handling asynchronous JavaScript/Promises).\n- Medium Priority: Advanced React concepts (Context API, custom hooks, performance optimization) and basic state management (Redux Toolkit or Zustand).\n- Low Priority: Unit testing basics (Jest/React Testing Library) and styling frameworks/libraries (Tailwind CSS or Material-UI).\n\n4. Learning Roadmap\nHere is a practical 4-week learning roadmap designed to bridge your high and medium priority skill gaps:\n- Week 1: Git, GitHub, and API Integration. Focus on learning Git commands, setting up a GitHub repository, practicing pull requests, and mastering Fetch API / Axios for handling asynchronous data in React.\n- Week 2: Advanced React & State Management. Deep dive into React hooks (useEffect, useRef, useCallback, useMemo) and introduce a lightweight state management library or Context API for global state.\n- Week 3: Styling and Responsive UI Frameworks. Learn Tailwind CSS or another modern utility-first framework to build clean, mobile-first responsive interfaces rapidly.\n- Week 4: Portfolio Polish and Deployment. Build a capstone project utilizing all the above skills, write a clean README.md file, and deploy your project live on platforms like Vercel or Netlify.\n\n5. Project Recommendations\n- Project 1: Full-Featured E-Commerce Product Catalog. Build a React application that fetches product data from a public API (such as Fake Store API), implements search and filter functionalities, includes a shopping cart using global state management, and is fully styled with Tailwind CSS.\n- Project 2: Interactive Dashboard / Weather App. Create a dashboard that takes user input or location data, fetches live weather or financial data asynchronously, handles loading and error states cleanly, and displays dynamic charts or visual cards.\n\n6. Sources\nSearch tool authentication failed (Error 401: Unauthorized), so no live source URLs were retrieved."
}
```

## Server & Tool Execution Logs (Search failure demo (server restarted with an invalid TAVILY_API_KEY))
```text
[03-career-research] Server listening on http://localhost:3003 (model: gemini-3.5-flash-lite)
----- request 1: POST /career/analyze -----
[03-career-research][TOOL START] {
  name: 'tavily_search',
  input: '{"query":"Frontend Developer skills requirements fresher India 2026"}'
}
Response {
  status: 401,
  statusText: 'Unauthorized',
  headers: Headers {
    'content-type': 'application/json',
    'content-length': '87',
    connection: 'keep-alive',
    date: 'Fri, 18 Dec 2026 16:28:14 GMT',
    'x-cache': 'Error from cloudfront',
    via: '1.1 35f1dc181c2b33bfa82b674f97998e2a.cloudfront.net (CloudFront)',
    'x-amz-cf-pop': 'MAA52-P1',
    'alt-svc': 'h3=":443"; ma=86400',
    'x-amz-cf-id': 'u3xhwzllOG63LQmxfkPBbIhQGRWlb7oWgwjEdUe2PEcCvq9G0S2owQ=='
  },
  body: ReadableStream { locked: false, state: 'readable', supportsBYOB: true },
  bodyUsed: false,
  ok: false,
  redirected: false,
  type: 'basic',
  url: 'https://api.tavily.com/search'
}
[03-career-research][TOOL CALL] {
  name: 'tavily_search',
  args: {
    query: 'Frontend Developer skills requirements fresher India 2026'
  }
}
[03-career-research][TOOL RESULT] {
  name: 'tavily_search',
  status: 'success',
  urlCount: 0,
  preview: '{"error":"Error 401: Unauthorized: missing or invalid API key."}'
}
```
