import type { Project } from "./data/projects";
import { initLldCanvas, lldCanvasSection } from "./lldCanvas";

export { initLldCanvas as initWarehouseSchemaCanvas };

const wrap = "mx-auto w-full max-w-[1200px] px-5 md:px-8";
const title = "text-3xl font-semibold leading-tight tracking-tight text-neutral-900 md:text-5xl";
const body = "text-base leading-relaxed text-neutral-600 md:text-lg";

const figure = (src: string, alt: string, caption: string) => `
  <figure class="overflow-hidden rounded-3xl border border-neutral-200 bg-white">
    <img class="block w-full" src="${src}" alt="${alt}" loading="lazy" />
    <figcaption class="border-t border-neutral-200 px-5 py-3 text-sm text-neutral-500">${caption}</figcaption>
  </figure>`;

export function warehouseCaseStudyPage(project: Project): string {
  return `
    <div class="min-h-screen bg-neutral-50 font-sans text-neutral-900 antialiased">
      <header class="sticky top-0 z-40 border-b border-neutral-200 bg-neutral-50/90 backdrop-blur">
        <div class="${wrap} flex h-16 items-center justify-between">
          <a href="/" class="text-lg font-bold tracking-tight">SHUBHVRAT.</a>
          <nav class="flex gap-5 text-sm font-medium text-neutral-600" aria-label="Main navigation">
            <a class="hover:text-neutral-900" href="/">Home</a>
            <a class="hover:text-neutral-900" href="/case-study">Case studies</a>
          </nav>
        </div>
      </header>

      <main>
        <section class="py-14 md:py-20">
          <div class="${wrap}">
            <a class="mb-8 inline-block text-sm text-neutral-500 hover:text-neutral-900" href="/case-study">← All case studies</a>
            <p class="text-sm font-semibold uppercase tracking-[0.16em] text-neutral-500">Full-stack take-home</p>
            <h1 class="mt-4 max-w-4xl text-4xl font-semibold leading-tight tracking-tight md:text-7xl">${project.name}</h1>
            <p class="mt-6 max-w-3xl ${body}">${project.summary}</p>
            <p class="mt-5 text-sm text-neutral-500">${project.role}</p>
          </div>
        </section>

        <section class="pb-14 md:pb-20">
          <div class="${wrap}">${figure("/images/warehouse-cover.png", "Warehouse Management cover image", "Warehouse Management")}</div>
        </section>

        <section class="pb-16 md:pb-24">
          <div class="${wrap} grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">Load</p>
              <h2 class="mt-4 ${title}">Pallet number, barcode, item/product name, quantity, and destination storage location.</h2>
              <p class="mt-5 ${body}">${project.outcome}</p>
              <p class="mt-4 ${body}">Submitting represents palletization at A1 followed by shuttle transfer to the selected location. Show the resulting warehouse state and communicate success or failure clearly.</p>
            </div>
            ${figure("/images/warehouse-dashboard.png", "Warehouse technician dashboard with the add pallet dialog open for location A2", "Technician dashboard · Add pallet to A2")}
          </div>
        </section>

        <section class="border-y border-neutral-200 bg-white py-16 md:py-24">
          <div class="${wrap} grid gap-8 md:grid-cols-2">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">The warehouse</p>
              <h2 class="mt-4 ${title}">5 x 5 grid</h2>
              <p class="mt-5 ${body}">${project.challenge}</p>
              <p class="mt-4 ${body}">A shuttle transfers pallets between A1 and storage locations. Operations complete immediately in this application. Physical hardware integration and movement animation are not required.</p>
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">Users and access</p>
              <h2 class="mt-4 ${title}">Roles</h2>
              <p class="mt-5 ${body}">${project.approach}</p>
            </div>
          </div>
        </section>

        <section class="py-16 md:py-24">
          <div class="${wrap}">
            <p class="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">Application workflows</p>
            <h2 class="mt-4 ${title}">Warehouse map, Load, Unload, shuttle status, and auditor dashboard</h2>
            <div class="mt-8 grid gap-5 md:grid-cols-2">
              <article class="rounded-3xl border border-neutral-200 bg-white p-6 md:p-8">
                <h3 class="text-xl font-semibold">Warehouse map</h3>
                <p class="mt-4 ${body}">Display the entire floor with location labels and a legend. Use green for free storage locations and red for occupied storage locations, with text or another indicator so colour is not the only way to understand the state. Clearly distinguish transfer point A1. Selecting an occupied location shows its pallet details.</p>
                <p class="mt-4 ${body}">Update the map after the user's operations, and show changes made in another session within five seconds while the application is active under normal local/network conditions. Polling is acceptable. The application must be usable on desktop and mobile screens.</p>
              </article>
              <article class="rounded-3xl border border-neutral-200 bg-white p-6 md:p-8">
                <h3 class="text-xl font-semibold">Unload</h3>
                <p class="mt-4 ${body}">The shuttle returns that location's pallet to A1, and the pallet leaves warehouse stock. Reflect the resulting state in the application.</p>
              </article>
              <article class="rounded-3xl border border-neutral-200 bg-white p-6 md:p-8">
                <h3 class="text-xl font-semibold">Shuttle status</h3>
                <p class="mt-4 ${body}">Provide a page showing one shuttle's identifier, status and battery percentage, backed by values stored in the database. All roles can view it.</p>
              </article>
              <article class="rounded-3xl border border-neutral-200 bg-white p-6 md:p-8">
                <h3 class="text-xl font-semibold">Auditor dashboard</h3>
                <p class="mt-4 ${body}">Show current occupied/free storage counts and a chart showing occupancy and free capacity over the past seven days. Supply reproducible sample history and explain how daily values are defined. Include useful pallet and warehouse information for inspection. Historical sample data is acceptable; document how it relates to current state.</p>
              </article>
            </div>
          </div>
        </section>

        ${lldCanvasSection()}

        <section class="border-t border-neutral-200 bg-white py-16 md:py-24">
          <div class="${wrap} max-w-4xl">
            <p class="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">Engineering decisions</p>
            <p class="mt-5 ${body}">Your API routes, database schema, component structure, authentication approach and detailed validation policy are your choices. Where the brief deliberately leaves a decision open, different reasonable designs are acceptable. Your documentation should make the decision clear and your code should implement it consistently.</p>
            <p class="mt-4 ${body}">Store warehouse and account state persistently. A static mock-up or browser-only simulation is not a substitute for a functioning frontend, API and database. Additional features are optional and should not displace the requested workflows. Elaborate infrastructure and hardware simulation are unnecessary.</p>
          </div>
        </section>

        <section class="py-16 md:py-24">
          <div class="${wrap}">
            <a class="inline-flex rounded-full bg-neutral-900 px-6 py-3 text-sm font-medium text-white hover:bg-neutral-700" href="/">Back to Best Works ↗</a>
          </div>
        </section>
      </main>
      <footer class="border-t border-neutral-200 py-8 text-center text-sm text-neutral-500">© ${new Date().getFullYear()} Shubhvrat</footer>
    </div>
  `;
}
