import './style.css'
import { projects } from './data/projects'
import { initWarehouseSchemaCanvas, warehouseCaseStudyPage } from './warehouseCaseStudy'

const appElement = document.querySelector<HTMLDivElement>('#app')

if (!appElement) {
  throw new Error('App element was not found')
}

const app: HTMLDivElement = appElement

const arrow = '<span aria-hidden="true">↗</span>'

type GithubRepository = {
  id: number
  name: string
  full_name: string
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  updated_at: string
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character] ?? character)
}

function initGithubRepositories(): void {
  const list = document.querySelector<HTMLElement>('[data-github-repositories]')
  if (!list) return

  const endpoint = import.meta.env.VITE_GITHUB_REPOS_API
  if (!endpoint) {
    list.innerHTML = '<p class="text-gray-400">Add VITE_GITHUB_REPOS_API to the project environment to load repositories.</p>'
    return
  }

  fetch(endpoint, { headers: { Accept: 'application/vnd.github+json' } })
    .then((response) => {
      if (!response.ok) throw new Error(`GitHub returned ${response.status}`)
      return response.json() as Promise<GithubRepository[]>
    })
    .then((repositories) => {
      if (!Array.isArray(repositories) || repositories.length === 0) {
        list.innerHTML = '<p class="text-gray-400">No public repositories found.</p>'
        return
      }

      list.innerHTML = repositories.map((repository) => {
        const name = escapeHtml(repository.name)
        const description = escapeHtml(repository.description || 'No description provided.')
        const language = repository.language ? `<span>${escapeHtml(repository.language)}</span>` : ''
        const updated = new Date(repository.updated_at).toLocaleDateString(undefined, {
          year: 'numeric', month: 'short', day: 'numeric'
        })
        const url = repository.html_url.startsWith('https://github.com/')
          ? escapeHtml(repository.html_url)
          : 'https://github.com/shubhvrat'

        return `
          <a class="group flex min-h-48 flex-col rounded-xl border border-gray-700 bg-gray-800 p-5 transition hover:-translate-y-1 hover:border-teal-400 focus:outline-none focus:ring-2 focus:ring-blue-400" href="${url}" target="_blank" rel="noreferrer">
            <div class="flex items-start justify-between gap-4">
              <h3 class="break-all text-lg font-semibold text-teal-100 group-hover:text-teal-300">${name}</h3>
              <span class="shrink-0 text-gray-400">${arrow}</span>
            </div>
            <p class="mt-3 flex-1 text-sm leading-relaxed text-gray-300">${description}</p>
            <div class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-400">
              ${language}<span>★ ${repository.stargazers_count.toLocaleString()}</span><span>Updated ${updated}</span>
            </div>
          </a>
        `
      }).join('')
    })
    .catch(() => {
      list.innerHTML = '<p class="text-gray-400">Repositories could not be loaded right now. Visit <a class="text-blue-400 hover:text-blue-300" href="https://github.com/shubhvrat" target="_blank" rel="noreferrer">github.com/shubhvrat</a>.</p>'
    })
}

const header = `
  <header class="bg-gray-800 py-4">
    <div class="mx-auto flex max-w-5xl items-center justify-between px-4">
      <a class="grid size-8 place-items-center rounded-full bg-white font-bold text-slate-700" href="/" aria-label="Shubhvrat home">S</a>
      <nav class="flex gap-2" aria-label="Main navigation">
        <a class="rounded bg-gray-700 px-4 py-2 text-sm font-medium text-gray-100 transition hover:bg-gray-600" href="/">Home</a>
        <a class="rounded bg-gray-700 px-4 py-2 text-sm font-medium text-gray-100 transition hover:bg-gray-600" href="/case-study">Case studies</a>
        <a class="rounded bg-gray-700 px-4 py-2 text-sm font-medium text-gray-100 transition hover:bg-gray-600" href="/experience">Work</a>
      </nav>
    </div>
  </header>
`

const footer = `
  <footer class="bg-gray-800 px-4 py-4 text-center text-sm text-gray-400">
    © ${new Date().getFullYear()} Shubhvrat
  </footer>
`

function projectArtwork(name: string, artClass: string, large = false, coverImage?: string): string {
  if (coverImage) {
    return `<div class="relative aspect-[16/9] overflow-hidden bg-[#0b1220]" role="img" aria-label="${name} project cover"><img class="h-full w-full object-cover" src="${coverImage}" alt="${name} warehouse cover"/></div>`
  }

  const sizeClass = large ? 'min-h-80' : 'min-h-48'

  return `
    <div class="relative grid aspect-[3/2] ${sizeClass} overflow-hidden place-items-center ${artClass}" role="img" aria-label="${name} project preview">
      <div class="absolute size-40 rounded-full border border-black/10 shadow-[0_0_0_18px_rgba(255,255,255,0.18),0_0_0_38px_rgba(255,255,255,0.12)]"></div>
      <div class="group relative z-10 w-4/5 -rotate-2 overflow-hidden rounded-md border border-stone-200 bg-white shadow-xl transition-transform duration-200 hover:rotate-0">
        <div class="relative flex h-6 items-center gap-1 border-b border-stone-100 px-2">
          <i class="size-1 rounded-full bg-stone-300"></i><i class="size-1 rounded-full bg-stone-300"></i><i class="size-1 rounded-full bg-stone-300"></i>
          <span class="absolute left-1/2 -translate-x-1/2 text-[7px] text-stone-500">${name}</span>
        </div>
        <div class="flex min-h-32">
          <div class="flex w-1/5 flex-col gap-2 border-r border-stone-100 p-3">
            <i class="mb-1 h-1 w-6 rounded bg-lime-300"></i><i class="h-1 w-4/5 rounded bg-stone-200"></i><i class="h-1 w-3/5 rounded bg-stone-200"></i><i class="h-1 w-4/5 rounded bg-stone-200"></i>
          </div>
          <div class="flex-1 p-4">
            <i class="block h-1.5 w-1/3 rounded bg-stone-600"></i><i class="mt-1 block h-1 w-1/4 rounded bg-stone-200"></i>
            <div class="mt-4 flex gap-2"><i class="h-7 flex-1 rounded border border-stone-100 bg-stone-50"></i><i class="h-7 flex-1 rounded border border-stone-100 bg-stone-50"></i><i class="h-7 flex-1 rounded border border-stone-100 bg-stone-50"></i></div>
            <div class="mt-3 flex h-10 items-end gap-1 border border-stone-100 px-2 pt-2"><i class="h-1/3 flex-1 rounded-t bg-lime-200"></i><i class="h-2/3 flex-1 rounded-t bg-lime-300"></i><i class="h-1/2 flex-1 rounded-t bg-lime-200"></i><i class="h-3/4 flex-1 rounded-t bg-lime-300"></i><i class="h-2/5 flex-1 rounded-t bg-lime-200"></i><i class="h-4/5 flex-1 rounded-t bg-lime-300"></i></div>
          </div>
        </div>
      </div>
    </div>
  `
}

function projectCard(project: typeof projects[number]): string {
  return `
    <a class="group flex min-w-0 flex-col overflow-hidden rounded-md border border-gray-700 bg-gray-800 shadow-sm transition duration-150 hover:-translate-y-1 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400" href="/case-study/${project.slug}">
      ${projectArtwork(project.name, project.artClass, false, project.coverImage)}
      <div class="flex flex-1 flex-col justify-between p-4">
        <div>
          <div class="flex items-center justify-between font-semibold text-gray-200 transition group-hover:text-teal-300">
            <h3 class="m-0 text-base">${project.name}</h3>
            <span aria-hidden="true" class="text-gray-400">${arrow}</span>
          </div>
          <p class="mt-2 text-sm leading-relaxed text-gray-500 transition group-hover:text-teal-200">${project.summary}</p>
        </div>
        <div class="mt-4 flex flex-wrap gap-2">
          ${project.services.slice(0, 2).map((service) => `<span class="rounded-full bg-gray-700 px-3 py-1 text-xs text-gray-300">${service}</span>`).join('')}
        </div>
      </div>
    </a>
  `
}

function homePage(): string {
  return `
    <div class="min-h-screen bg-gray-900 text-gray-100">
      ${header}
      <main>
        <section class="bg-gray-800">
          <div class="mx-auto flex max-w-5xl flex-col items-center px-4 py-12 text-center">
            <div class="mb-4 grid size-32 place-items-center rounded-full bg-orange-200 text-4xl font-medium text-gray-700" aria-label="Shubhvrat profile image placeholder">S</div>
            <h1 class="mb-1 text-4xl font-bold tracking-tight text-teal-100">Hey, I’m Shubhvrat!</h1>
            <div class="mt-6 flex flex-wrap justify-center gap-2">
              <a class="rounded bg-teal-300 px-3 py-1 font-semibold text-gray-900 transition hover:bg-teal-200" href="/experience">Work</a>
              <a class="rounded bg-blue-200 px-3 py-1 font-semibold text-blue-800 transition hover:bg-blue-300" href="https://www.linkedin.com/in/shubhvratkulkarni/" target="_blank" rel="noreferrer">LinkedIn</a>
              <a class="rounded bg-gray-300 px-3 py-1 font-semibold text-gray-800 transition hover:bg-gray-400" href="https://github.com/shubhvrat" target="_blank" rel="noreferrer">GitHub</a>
            </div>
          </div>
        </section>

        <section class="bg-gray-900" id="work">
          <div class="mx-auto my-8 max-w-5xl px-4">
            <h2 class="text-4xl font-bold text-teal-300">Best Works</h2>
            <p class="text-2xl text-gray-500">Software Engineering · Full-Stack Development</p>
            <div class="my-4 mx-auto grid max-w-xl grid-cols-1 gap-4">${projects.map(projectCard).join('')}</div>
            <div class="mt-8 flex flex-col items-center justify-center py-4 text-center">
              <p class="mb-1 text-lg font-bold text-gray-400">See more of my work?</p>
              <a class="text-blue-400 hover:text-blue-300" href="/case-study">Explore my case studies</a>
              <a class="mt-3 rounded-md bg-gray-800 px-6 py-2 text-gray-100 transition hover:bg-gray-700" href="/case-study">View case studies</a>
            </div>
          </div>
        </section>

        <section class="bg-gray-900 px-4 py-10" id="about">
          <div class="mx-auto max-w-3xl">
            <h2 class="text-4xl font-bold text-teal-300">Professional Summary</h2>
            <p class="mt-4 leading-relaxed text-gray-300">Software Engineer building and maintaining production web applications and REST APIs with TypeScript, JavaScript, React.js and Next.js. Experienced in debugging issues across application and API layers, role-based access control, manual testing and CI/CD. MCA graduate with a strong grounding in SQL, data structures and algorithms, SDLC and Agile, with a focus on ownership and structured problem-solving.</p>
          </div>
        </section>

        <section class="bg-gray-900 px-4 py-10" id="github-repositories" aria-labelledby="github-repositories-title">
          <div class="mx-auto max-w-5xl">
            <div class="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p class="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">GitHub</p>
                <h2 id="github-repositories-title" class="text-4xl font-bold text-teal-300">Repositories</h2>
              </div>
              <a class="text-blue-400 hover:text-blue-300" href="https://github.com/shubhvrat" target="_blank" rel="noreferrer">View GitHub profile ${arrow}</a>
            </div>
            <div data-github-repositories aria-live="polite" class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <p class="text-gray-400">Loading repositories…</p>
            </div>
          </div>
        </section>
      </main>
      ${footer}
    </div>
  `
}

function caseStudiesPage(): string {
  return `
    <div class="min-h-screen bg-gray-900 text-gray-100">
      ${header}
      <main>
        <section class="mx-auto max-w-5xl px-4 py-12">
          <p class="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">Case studies</p>
          <h1 class="text-4xl font-bold text-teal-300">Selected work</h1>
          <p class="mt-2 max-w-2xl text-xl text-gray-400">A closer look at the problems, design decisions, and details behind each product.</p>
        </section>
        <section class="mx-auto max-w-5xl px-4 pb-12">
          <div class="mx-auto grid max-w-xl grid-cols-1 gap-4">${projects.map(projectCard).join('')}</div>
        </section>
      </main>
      ${footer}
    </div>
  `
}

function experiencePage(): string {
  const experiences = [
    {
      role: 'Software Engineer',
      company: 'Trackk',
      dates: 'Nov 2025 – Present',
      highlights: [
        'Build and maintain production application features across frontend and backend layers using React.js, Next.js and TypeScript.',
        'Investigate, debug and resolve production issues across application and API layers.',
        'Design and develop REST APIs connecting frontend components with backend services.',
        'Built an admin dashboard that reduced the operational burden on operations and marketing teams.',
        'Implemented Role-Based Access Control (RBAC) to restrict access to protected admin features, storing user permissions and data in MongoDB.',
        'Worked with AWS EC2 and S3, using S3 to store application assets.',
        'Revamped the entire company website in Next.js, contributing to 2.4M impressions and an improved user experience.',
        'Created reusable components and collaborated with cross-functional teams to deliver maintainable software.'
      ]
    },
    {
      role: 'Software Developer Intern',
      company: 'Pavesoft Technologies LLP',
      dates: 'Jan 2025 – Jun 2025',
      highlights: [
        'Developed responsive, reusable components with React.js, Next.js and TypeScript for international client projects.',
        'Integrated application components with backend services using tRPC and Prisma.',
        'Supported build and deployment workflows using Jenkins CI/CD pipelines and Docker.',
        'Performed manual testing to validate functionality, identify defects and verify expected behaviour.'
      ]
    }
  ]

  return `
    <div class="min-h-screen bg-gray-900 text-gray-100">
      ${header}
      <main>
        <section class="mx-auto max-w-5xl px-4 py-12">
          <h1 class="mb-8 text-4xl font-bold text-teal-300">Professional Experience</h1>
          <div class="space-y-5">
            ${experiences.map((experience) => `
              <article class="rounded-md border border-gray-700 bg-gray-800 p-6 sm:p-8">
                <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div>
                    <h2 class="text-2xl font-bold text-teal-100">${experience.role}</h2>
                    <p class="mt-1 text-lg text-gray-300">${experience.company}</p>
                  </div>
                  <p class="text-sm font-medium text-gray-400">${experience.dates}</p>
                </div>
                <ul class="mt-6 space-y-3 text-sm leading-relaxed text-gray-300">
                  ${experience.highlights.map((highlight) => `<li class="flex gap-3"><span class="mt-2 size-1.5 shrink-0 rounded-full bg-teal-300" aria-hidden="true"></span><span>${highlight}</span></li>`).join('')}
                </ul>
              </article>
            `).join('')}
          </div>
        </section>
      </main>
      ${footer}
    </div>
  `
}

function projectPage(slug: string): string {
  const project = projects.find((item) => item.slug === slug)

  if (!project) {
    return `
      <div class="min-h-screen bg-gray-900 text-gray-100">
        ${header}
        <main class="mx-auto min-h-[65vh] max-w-5xl px-4 py-24">
          <p class="text-sm font-semibold uppercase tracking-wide text-gray-400">Page not found</p>
          <h1 class="mt-3 text-4xl font-bold text-teal-300">Let’s get you back on track.</h1>
          <a class="mt-6 inline-block text-blue-400 hover:text-blue-300" href="/case-study">View case studies ${arrow}</a>
        </main>
        ${footer}
      </div>
    `
  }

  if (project.slug === 'warehouse-management') return warehouseCaseStudyPage(project)

  return `
    <div class="min-h-screen bg-gray-900 text-gray-100">
      ${header}
      <main class="mx-auto max-w-5xl px-4">
        <section class="py-8">
          <a class="mb-8 inline-block text-sm text-blue-400 hover:text-blue-300" href="/case-study">← All case studies</a>
          <p class="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">${project.category} · ${project.year}</p>
          <h1 class="text-4xl font-bold text-teal-300">${project.name}</h1>
          <p class="mt-2 max-w-2xl text-xl text-gray-300">${project.summary}</p>
          <div class="mt-6 grid max-w-2xl grid-cols-1 gap-5 sm:grid-cols-2">
            <div><h2 class="text-xs font-semibold uppercase tracking-wide text-gray-400">My role</h2><p class="mt-1 text-sm text-gray-200">${project.role}</p></div>
            <div><h2 class="text-xs font-semibold uppercase tracking-wide text-gray-400">Services</h2><p class="mt-1 text-sm text-gray-200">${project.services.join(' · ')}</p></div>
          </div>
        </section>
        <section class="overflow-hidden rounded-md border border-gray-700">${projectArtwork(project.name, project.artClass, true, project.coverImage)}</section>
        <section class="grid grid-cols-1 gap-4 border-b border-gray-700 py-10 sm:grid-cols-[180px_1fr]">
          <p class="text-sm font-semibold uppercase tracking-wide text-gray-400">01 / The challenge</p>
          <div><h2 class="text-2xl font-bold text-teal-300">Starting with the real problem.</h2><p class="mt-3 leading-relaxed text-gray-300">${project.challenge}</p></div>
        </section>
        <section class="grid grid-cols-1 gap-4 border-b border-gray-700 py-10 sm:grid-cols-[180px_1fr]">
          <p class="text-sm font-semibold uppercase tracking-wide text-gray-400">02 / The approach</p>
          <div><h2 class="text-2xl font-bold text-teal-300">Clarity at every step.</h2><p class="mt-3 leading-relaxed text-gray-300">${project.approach}</p></div>
        </section>
        <section class="grid grid-cols-1 gap-4 py-10 sm:grid-cols-[180px_1fr]">
          <p class="text-sm font-semibold uppercase tracking-wide text-gray-400">03 / The outcome</p>
          <div><h2 class="text-2xl font-bold text-teal-300">Made for what comes next.</h2><p class="mt-3 leading-relaxed text-gray-300">${project.outcome}</p></div>
        </section>
        <section class="border-t border-gray-700 py-8">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-400">Keep exploring</p>
          <div class="mt-3 flex flex-wrap gap-6">${projects.filter((item) => item.slug !== project.slug).map((item) => `<a class="text-teal-300 hover:text-teal-100" href="/case-study/${item.slug}">${item.name} ${arrow}</a>`).join('')}</div>
        </section>
      </main>
      ${footer}
    </div>
  `
}

function renderPage(): void {
  const path = window.location.pathname.replace(/\/$/, '') || '/'
  const projectMatch = path.match(/^\/case-study\/([^/]+)$/)

  if (projectMatch) {
    app.innerHTML = projectPage(projectMatch[1])
  } else if (path === '/case-study') {
    app.innerHTML = caseStudiesPage()
  } else if (path === '/experience') {
    app.innerHTML = experiencePage()
  } else {
    app.innerHTML = homePage()
  }

  initWarehouseSchemaCanvas()
  if (path === '/') initGithubRepositories()
  window.scrollTo(0, 0)
}

document.addEventListener('click', (event) => {
  const target = event.target
  const link = target instanceof Element ? target.closest('a') : null

  if (!link || link.origin !== window.location.origin || link.target === '_blank') {
    return
  }

  const url = new URL(link.href)

  if (url.hash && url.pathname === window.location.pathname) {
    return
  }

  event.preventDefault()
  window.history.pushState({}, '', `${url.pathname}${url.hash}`)
  renderPage()

  if (url.hash) {
    document.querySelector(url.hash)?.scrollIntoView({ behavior: 'smooth' })
  }
})

window.addEventListener('popstate', renderPage)

renderPage()
