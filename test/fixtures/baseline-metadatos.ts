export type Idioma = "es" | "ca" | "en"

export interface MetadatosBase {
  title: string
  description: string
}

export const PAGINAS_BASE = [
  "nosotros",
  "contacto",
  "creencias",
  "horarios",
  "galeria",
] as const

export type PaginaBase = (typeof PAGINAS_BASE)[number]

export const BASELINE_METADATOS: Record<
  Idioma,
  Record<PaginaBase, MetadatosBase>
> = {
  es: {
    nosotros: {
      title: "Nosotros",
      description: "Conoce nuestra historia y misión",
    },
    contacto: {
      title: "Contacto",
      description: "Ponte en contacto con nosotros",
    },
    creencias: {
      title: "Nuestras Creencias",
      description: "Conoce los principios fundamentales de nuestra fe",
    },
    horarios: {
      title: "Horarios",
      description: "Horarios de nuestras actividades y servicios",
    },
    galeria: {
      title: "Galería",
      description: "Momentos especiales de nuestra comunidad",
    },
  },
  ca: {
    nosotros: {
      title: "Nosaltres",
      description: "Coneix la nostra història i missió",
    },
    contacto: {
      title: "Contacte",
      description: "Posa't en contacte amb nosaltres",
    },
    creencias: {
      title: "Les Nostres Creences",
      description: "Coneix els principis fonamentals de la nostra fe",
    },
    horarios: {
      title: "Horaris",
      description: "Horaris de les nostres activitats i serveis",
    },
    galeria: {
      title: "Galeria",
      description: "Moments especials de la nostra comunitat",
    },
  },
  en: {
    nosotros: {
      title: "About Us",
      description: "Learn about our history and mission",
    },
    contacto: {
      title: "Contact",
      description: "Get in touch with us",
    },
    creencias: {
      title: "Our Beliefs",
      description: "Learn about the fundamental principles of our faith",
    },
    horarios: {
      title: "Schedule",
      description: "Schedules of our activities and services",
    },
    galeria: {
      title: "Gallery",
      description: "Special moments from our community",
    },
  },
}
