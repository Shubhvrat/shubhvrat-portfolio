export type Project = {
  slug: string
  name: string
  category: string
  summary: string
  year: string
  artClass: string
  coverImage?: string
  role: string
  challenge: string
  approach: string
  outcome: string
  services: string[]
}

export const projects: Project[] = [
  {
    slug: 'warehouse-management',
    name: 'Warehouse Management',
    category: 'Warehouse operations | Web application',
    summary: 'A full-stack warehouse management application with a React + TypeScript frontend and a Django REST Framework API.',
    year: '2026',
    artClass: 'bg-sky-50',
    coverImage: '/images/warehouse-cover.png',
    role: 'React + TypeScript frontend | Django REST Framework API',
    challenge: 'The warehouse floor is a 5 x 5 grid. Columns are labelled A-E and rows 1-5, giving locations such as B2 and E5. A1 is the transfer point, where pallets enter and leave the warehouse. The other 24 locations are storage locations. A storage location holds one pallet.',
    approach: 'All users log in and can view the warehouse map, pallet details and shuttle status. Auditor access is read-only. The auditor dashboard is available to auditors and admins; user administration is available to admins; stock operations are available to technicians and admins. Implement access restrictions on the backend as well as reflecting them in the UI.',
    outcome: 'A technician selects Load and enters the following in a dialog: Pallet number, Barcode, Item/product name, Quantity, and Destination storage location.',
    services: ['React + TypeScript', 'Django REST Framework']
  }
]
