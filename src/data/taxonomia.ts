// Taxonomía del sitio: dos niveles de organización del conocimiento.
// Área  -> rama general (por ejemplo, "Desarrollo Web").
// Categoría -> tema dentro del área (por ejemplo, "Bases de datos").
// Cada entrada del blog declara a qué área y categoría pertenece en su frontmatter.

export interface Categoria {
  id: string;
  nombre: string;
  descripcion: string;
}

export interface Area {
  id: string;
  nombre: string;
  descripcion: string;
  /** Color de acento (se usa en la interfaz para diferenciar cada área). */
  color: string;
  categorias: Categoria[];
}

export const areas: Area[] = [
  {
    id: 'desarrollo-web',
    nombre: 'Desarrollo Web',
    descripcion:
      'Del problema a la aplicación en producción: fundamentos, arquitectura, datos, DevOps y despliegue en la nube.',
    color: '#3b82f6',
    categorias: [
      {
        id: 'fundamentos',
        nombre: 'Fundamentos',
        descripcion: 'Las bases del oficio: ciclo de vida del software, herramientas y vocabulario esencial.',
      },
      {
        id: 'arquitectura',
        nombre: 'Arquitectura y diseño',
        descripcion: 'Cómo se estructura una aplicación: capas, hexagonal, monolito, microservicios y patrones.',
      },
      {
        id: 'bases-de-datos',
        nombre: 'Bases de datos',
        descripcion: 'Relacionales y no relacionales, modelado, consultas e integridad de la información.',
      },
      {
        id: 'backend',
        nombre: 'Backend y APIs',
        descripcion: 'Servicios, lógica de negocio, REST, GraphQL, autenticación y validaciones.',
      },
      {
        id: 'frontend',
        nombre: 'Frontend y UI',
        descripcion: 'Interfaces, accesibilidad, rendimiento y frameworks del lado del cliente.',
      },
      {
        id: 'devops',
        nombre: 'DevOps y CI/CD',
        descripcion: 'Automatización, contenedores, integración y entrega continua de software.',
      },
      {
        id: 'cloud',
        nombre: 'Cloud y despliegue',
        descripcion: 'Servicios de nube para publicar aplicaciones: contenedores, cómputo y almacenamiento.',
      },
      {
        id: 'pruebas',
        nombre: 'Pruebas y calidad',
        descripcion: 'Tipos de pruebas, cobertura, calidad y confianza para cambiar el código sin miedo.',
      },
      {
        id: 'seguridad',
        nombre: 'Seguridad',
        descripcion: 'Buenas prácticas, gestión de secretos y protección de aplicaciones web.',
      },
    ],
  },
  {
    id: 'concursos-publicos',
    nombre: 'Concursos Públicos',
    descripcion:
      'Preparación de temarios oficiales: derecho, lengua, razonamiento y actualidad, con resúmenes y banco de preguntas.',
    color: '#10b981',
    categorias: [
      {
        id: 'derecho-constitucional',
        nombre: 'Derecho constitucional',
        descripcion: 'Constitución, derechos fundamentales y organización del Estado.',
      },
      {
        id: 'derecho-administrativo',
        nombre: 'Derecho administrativo',
        descripcion: 'Acto administrativo, procedimiento, contratación y régimen de empleado público.',
      },
      {
        id: 'lengua-y-redaccion',
        nombre: 'Lengua y redacción',
        descripcion: 'Comprensión lectora, gramática, ortografía y redacción oficial.',
      },
      {
        id: 'razonamiento-logico',
        nombre: 'Razonamiento lógico',
        descripcion: 'Series, silogismos, analogías y problemas de lógica.',
      },
      {
        id: 'matematicas',
        nombre: 'Matemáticas',
        descripcion: 'Aritmética, porcentajes, regla de tres y razonamiento numérico.',
      },
      {
        id: 'informatica-general',
        nombre: 'Informática general',
        descripcion: 'Conceptos de informática, ofimática y seguridad digital aplicados a concursos.',
      },
      {
        id: 'actualidades',
        nombre: 'Actualidades',
        descripcion: 'Hechos relevantes y contexto para las pruebas de conocimiento general.',
      },
      {
        id: 'tributario',
        nombre: 'Tributario y aduanero',
        descripcion: 'Impuestos nacionales, departamentales y municipales, obligaciones tributarias y control aduanero (DIAN).',
      },
      {
        id: 'cobro-coactivo',
        nombre: 'Embargos, secuestros y títulos ejecutivos',
        descripcion: 'Ejecución y cobro coactivo: embargos, bienes inembargables, secuestro y títulos ejecutivos (Ley 1564 de 2012).',
      },
      {
        id: 'gestion-publica',
        nombre: 'Gestión pública',
        descripcion: 'Modelos y sistemas de gestión del Estado: MIPG, FURAG, SIGEP II y SUIT.',
      },
      {
        id: 'gestion-documental',
        nombre: 'Gestión documental',
        descripcion: 'Gestión documental y función archivística: Archivo General de la Nación (Acuerdo 001 de 2024).',
      },
      {
        id: 'comportamental',
        nombre: 'Comportamental',
        descripcion: 'Pruebas comportamentales: competencias y comportamientos esperados del servidor público.',
      },
      {
        id: 'simulacros',
        nombre: 'Simulacros',
        descripcion: 'Pruebas de práctica por tema, con preguntas y justificación, para medir lo aprendido.',
      },
    ],
  },
];

export function getArea(id: string): Area | undefined {
  return areas.find((area) => area.id === id);
}

export function getCategoria(areaId: string, categoriaId: string): Categoria | undefined {
  return getArea(areaId)?.categorias.find((categoria) => categoria.id === categoriaId);
}

export const areasIds = areas.map((area) => area.id);
export const categoriasIds = areas.flatMap((area) => area.categorias.map((c) => c.id));
