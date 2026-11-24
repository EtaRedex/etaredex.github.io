
export type TaskStatus =
  | "completed"
  | "in-progress"
  | "planned"
  | "investigating"
  | "blocked"
  | "deferred";

export interface RoadmapTask {
  id: string;
  code: string;
  title: string;
  description: string;
  status: TaskStatus;
  deliverable: string;
  dependencies: string[];
  notes?: string[];
}

export interface RoadmapPhase {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  objective: string;
  tasks: RoadmapTask[];
}

export const roadmap: RoadmapPhase[] = [
  {
    id: "foundations",
    number: "01",
    title: "Foundations",
    subtitle: "Define and implement the language",
    objective: "Establish a small, coherent language and a working compiler path.",
    tasks: [
      {
        id: "language-definition",
        code: "01.1",
        title: "Language definition",
        description: "Specify the initial syntax, primitive types, values, scope rules, function behaviour and expression evaluation.",
        status: "in-progress",
        deliverable: "An initial language specification with representative programs.",
        dependencies: [],
        notes: [
          "Keep unsettled decisions explicit.",
          "Avoid designing features outside the initial language subset."
        ]
      },
      {
        id: "frontend",
        code: "01.2",
        title: "Compiler frontend",
        description: "Implement lexical analysis, parsing, AST construction, name resolution, type checking and diagnostics.",
        status: "planned",
        deliverable: "A frontend that accepts valid programs and rejects invalid ones with source locations.",
        dependencies: ["language-definition"]
      },
      {
        id: "c-backend",
        code: "01.3",
        title: "C backend",
        description: "Translate the typed frontend representation into C while preserving Addar's specified semantics.",
        status: "planned",
        deliverable: "A compiler that emits compilable C for the initial language subset.",
        dependencies: ["frontend"]
      },
      {
        id: "web-interpreter",
        code: "01.4",
        title: "Web interpreter",
        description: "Implement a TypeScript interpreter for the same language semantics and expose it through a browser playground.",
        status: "planned",
        deliverable: "A browser playground with execution output and diagnostics.",
        dependencies: ["language-definition"]
      },
      {
        id: "semantic-tests",
        code: "01.5",
        title: "Semantic consistency tests",
        description: "Compare interpreter behaviour with programs compiled through the C backend.",
        status: "planned",
        deliverable: "A regression suite covering the semantics implemented by both execution paths.",
        dependencies: ["c-backend", "web-interpreter"]
      }
    ]
  },
  {
    id: "consolidation",
    number: "01.5",
    title: "Consolidation",
    subtitle: "Make the language coherent",
    objective: "Review implementation experience before committing to a runtime design.",
    tasks: [
      {
        id: "semantics-review",
        code: "1.5.1",
        title: "Semantics review",
        description: "Review the implemented language and resolve contradictions or underspecified behaviour.",
        status: "planned",
        deliverable: "A revised specification grounded in working examples.",
        dependencies: ["semantic-tests"]
      },
      {
        id: "memory-model",
        code: "1.5.2",
        title: "Memory and value behaviour",
        description: "Investigate value representation, copying, references, lifetime expectations and their consequences for the future runtime.",
        status: "investigating",
        deliverable: "A documented memory-model decision or a bounded list of unresolved questions.",
        dependencies: ["semantics-review"]
      },
      {
        id: "stdlib-resources",
        code: "1.5.3",
        title: "Library and resource requirements",
        description: "Identify standard-library requirements and mechanisms for managing files, processes and external resources.",
        status: "planned",
        deliverable: "A minimal standard-library plan and resource-management requirements.",
        dependencies: ["semantics-review"]
      },
      {
        id: "runtime-requirements",
        code: "1.5.4",
        title: "Runtime requirements",
        description: "Derive runtime requirements from language features instead of designing speculative infrastructure.",
        status: "planned",
        deliverable: "A runtime requirements document with explicit non-goals.",
        dependencies: ["memory-model", "stdlib-resources"]
      }
    ]
  },
  {
    id: "runtime",
    number: "02",
    title: "Runtime",
    subtitle: "Build the execution machinery",
    objective: "Introduce a dedicated execution environment once its requirements are understood.",
    tasks: [
      {
        id: "vm-architecture",
        code: "02.1",
        title: "VM architecture",
        description: "Choose an initial execution model and define the responsibilities of the VM, runtime and compiler.",
        status: "planned",
        deliverable: "An architecture decision record and a minimal VM design.",
        dependencies: ["runtime-requirements"]
      },
      {
        id: "bytecode",
        code: "02.2",
        title: "Bytecode format",
        description: "Define instruction encoding, operands, constants, function representation and validation rules.",
        status: "planned",
        deliverable: "A documented bytecode format and disassembler.",
        dependencies: ["vm-architecture"]
      },
      {
        id: "value-representation",
        code: "02.3",
        title: "Value representation",
        description: "Implement runtime values informed by the memory and value-semantics decisions.",
        status: "planned",
        deliverable: "A tested value representation and operations over it.",
        dependencies: ["vm-architecture", "memory-model"]
      },
      {
        id: "execution-engine",
        code: "02.4",
        title: "Execution engine",
        description: "Execute validated bytecode and implement function calls, control flow and runtime errors.",
        status: "planned",
        deliverable: "A VM capable of running representative Addar programs.",
        dependencies: ["bytecode", "value-representation"]
      }
    ]
  },
  {
    id: "expansion",
    number: "03",
    title: "Expansion",
    subtitle: "Extend language and runtime capabilities",
    objective: "Add features when their semantics and runtime costs can be stated clearly.",
    tasks: [
      {
        id: "concurrency",
        code: "03.1",
        title: "Concurrency",
        description: "Investigate concurrency primitives and the scheduling model appropriate to Addar.",
        status: "planned",
        deliverable: "A constrained concurrency proposal and prototype.",
        dependencies: ["execution-engine"]
      },
      {
        id: "objects",
        code: "03.2",
        title: "Runtime objects",
        description: "Investigate first-class runtime entities and the language abstractions they require.",
        status: "planned",
        deliverable: "A prototype and specification for the selected object model.",
        dependencies: ["value-representation", "execution-engine"]
      },
      {
        id: "interop",
        code: "03.3",
        title: "C interoperability",
        description: "Define a safe boundary for calling C code and representing external resources.",
        status: "planned",
        deliverable: "A small, documented interoperability interface.",
        dependencies: ["execution-engine", "stdlib-resources"]
      }
    ]
  },
  {
    id: "beta",
    number: "04",
    title: "Beta release",
    subtitle: "Stabilise and publish",
    objective: "Make Addar understandable, reproducible and usable by people other than its author.",
    tasks: [
      {
        id: "testing",
        code: "04.1",
        title: "Testing and stability",
        description: "Expand regression coverage, test failure cases and fix implementation inconsistencies.",
        status: "planned",
        deliverable: "A repeatable test suite and known-limitations list.",
        dependencies: ["execution-engine"]
      },
      {
        id: "documentation",
        code: "04.2",
        title: "Documentation",
        description: "Document installation, syntax, semantics, examples and current limitations.",
        status: "planned",
        deliverable: "A user-facing language and toolchain guide.",
        dependencies: ["testing"]
      },
      {
        id: "release",
        code: "04.3",
        title: "Beta release",
        description: "Package the compiler, runtime and examples into a reproducible release.",
        status: "planned",
        deliverable: "A tagged beta release with a clear scope statement.",
        dependencies: ["documentation"]
      }
    ]
  }
];
