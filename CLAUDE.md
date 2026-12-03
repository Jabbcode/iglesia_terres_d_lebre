# Iglesia Terres de l'Ebre — Claude Code

Sitio web de iglesia cristiana con panel de administración.

**Producción:** https://www.ibterresdelebre.com  
**Repo:** https://github.com/Jabbcode/iglesia_terres_d_lebre

## Contexto del proyecto

- @.claude/context/arquitectura.md — stack, estructura de carpetas, módulos
- @.claude/context/workflow.md — flujo Git, branches, PRs, deploy
- @.claude/context/decisions.md — decisiones técnicas tomadas y su razonamiento
- @.claude/context/standards.md — estándares de código: constantes, TypeScript, convenciones

## Contexto de diseño

- @PRODUCT.md — registro (brand), usuarios, propósito, personalidad y anti-referencias
- @DESIGN.md — sistema visual: paleta ámbar/crema, tipografía Inter + Playfair, componentes

Registro **brand** (sitio público) con panel admin como superficie secundaria. North Star:
"La Bienvenida Cálida" — un único acento saturado (ámbar), acento serif de una sola
palabra por titular, base neutra accesible (WCAG AA) para toda la congregación. Evitar
siempre estética "iglesia antigua" (vitrales, gótico, look años 2000).

## Mantenimiento del contexto

Al terminar cualquier implementación significativa, actualizar los ficheros de contexto si aplica:

- **`arquitectura.md`** — si cambia el stack, se añaden módulos, cambia la estructura de carpetas o el flujo de datos
- **`workflow.md`** — si cambian convenciones de branches, proceso de deploy o comandos frecuentes
- **`decisions.md`** — si se toma una decisión técnica no obvia (qué se hizo, por qué, qué alternativas se descartaron)
- **`standards.md`** — si se acuerdan nuevas reglas de código, convenciones o se ajustan las existentes

No documentar cada cambio menor — solo lo que un Claude nuevo necesitaría saber para no repetir errores o entender por qué el código es como es.

## Reglas esenciales

- **Siempre crear PR y esperar confirmación antes de mergear**
- `export const revalidate` necesita literal numérico (`= 86400`), nunca variable importada
- Rutas `/api/public/*` usan `publicSuccess()`, no `success()`
- Uploads solo desde servidor via `/api/admin/upload`
- No hay variables `NEXT_PUBLIC_SUPABASE_*`

## Variables de entorno (server-only)

| Variable                    | Uso               |
| --------------------------- | ----------------- |
| `SUPABASE_URL`              | URL de Supabase   |
| `SUPABASE_SERVICE_ROLE_KEY` | Uploads y admin   |
| `DATABASE_URL`              | Prisma connection |
| `JWT_SECRET`                | Auth tokens       |

## Verificación

- Tests: `npm test`
- Lint: `npm run lint`
- Types: `npx tsc --noEmit`
- Build: `npm run build`
- Arranque: `npm run dev`

## Workspace

- Nombre: iglesia-terres
- Specs: ~/vault/workspaces/iglesia-terres/specs/
- Flujo SDD: /code-plan → aprobar → /code-implement → /spec-review
- Bugs: /bugfix (diagnóstico → aprobar → arreglo en rama bugfix/<slug>)

## Notion

- Proyecto: https://app.notion.com/p/30c14748013a80059b6de01bf81026b3
- Tareas: collection://30c14748-013a-806c-9c52-000b69287cbb

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:

- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
