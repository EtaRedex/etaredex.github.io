---
title: "Addar programming language and runtime"
description: "Why Addar exists, what it is trying to explore, and how its language, compiler, and future runtime are expected to develop."
date: 2026-11-24
stack: ["C++"]
---

## The Motivation

In all honesty, Addar started with an aesthetic motivation. I wondered what a programming language with syntax, terminology, and perhaps some of its conventions inspired by Moroccan Darija and culture could eventually become.

It is, in that sense, both an artistic and a technical project. It brings together my interests in programming language design, linguistics, and culture, with the intention of turning what is ordinarily a social and linguistic construct into the basis of a technical system.

That starting point is personal, but the questions it leads to are technical. A language is not just a set of words placed around familiar operators. Its syntax affects how programs are read; its type system determines which mistakes can be detected; and its execution model shapes what programs can do and what guarantees they can rely on. The more the project develops, the more the aesthetic question becomes connected to questions of semantics, implementation, and usability.

The second motivation is more practical: I want to understand how programming languages are actually designed, formalised, and implemented. Not simply how to write a parser or translate one syntax into another, but how the decisions made at the language level eventually affect its compiler, runtime, and the experience of programming with it.

There are quite a few questions I want to investigate along the way:

- How much does a programming language shape the way its users think about and approach problems?
- What does it take to build a language that is more than a different syntax for an existing one?
- How should interactions with the operating system be represented, and what does it take to make them safe?
- What are the actual trade-offs between different language and runtime designs?
- If several languages target the same virtual machine, what does that impose on the VM, and what compromises does it introduce?
- How is type inference implemented, and where does it become more trouble than it is worth?
- Should a language leave most decisions to the programmer, or enforce certain patterns? Is that even the right way to frame the question?
- Why have programming languages developed such a strong reliance on symbols and specialised notation rather than drawing more directly from natural languages?
- How difficult is it to build a serious runtime, and what are the problems that only become apparent once one exists?
- What can be learned from the JVM, .NET, BEAM, ML-family languages, and other execution environments?
- What can projects such as Jython, PyPy, and IronPython teach us about language implementations and interoperability?
- How are programming languages formalised, and how can their properties be reasoned about or proven?
- To what extent does the choice of execution model influence the language's design, sometimes in ways that are not immediately obvious?
- What trade-offs follow from using a stack-based virtual machine, and which language features should it support directly?
- How should the compiler frontend, bytecode or VM input, virtual machine, and runtime divide their responsibilities?

This project is an opportunity to investigate these questions through implementation rather than treating them as purely theoretical exercises. Some questions may have no single correct answer. The aim is to understand the constraints and trade-offs well enough to make deliberate decisions for Addar.

At the moment, Addar is still in what I would call **discovery mode**. Its syntax, semantics, and overall design are not completely settled. I expect some of these decisions to emerge progressively, as different parts of the language are implemented and tested.

Addar already has a very simple stack-based VM backend. This changes the implementation plan: the VM is not a distant goal that will be designed after a C backend or a WebAssembly backend. It is the execution foundation being explored now. The immediate task is to make the language semantics and the VM agree, then grow the VM and its runtime only as real language requirements emerge. C and WebAssembly are not planned as compilation backends for this version of the project. The implementation is primarily written in C++.

## What is Addar?

Addar is an experimental, statically typed, systems-oriented programming language inspired by Moroccan Darija.

The intention is to build something that offers a degree of safety and explicitness without necessarily exposing the programmer to the same level of low-level detail as C. Error handling, predictable behaviour, and a reasonably straightforward programming model are among its main design considerations.

Those aims are goals, not claims that the language already provides these guarantees. The current design is early, and terms such as *safe*, *predictable*, and *systems-oriented* will need concrete definitions. For example: what errors can a program encounter, which of them can be handled, how are resources released, and what does the language promise about memory and execution? Those questions belong to the work of designing the language, not to its description alone.

Addar is not an attempt to replace established languages such as C, C++, Rust, or Go. There is little reason to pretend that a personal experimental project can compete with decades of engineering and development behind them.

The more interesting objective is to investigate a different set of design choices, see where they lead, and build something that is enjoyable and coherent to use. If the project produces a useful language, that is a welcome result. Even if it does not, the process should make the design and implementation trade-offs more tangible.

## 0. Principles

The current principles are deliberately short. They are meant to guide decisions rather than serve as a finished specification.

- **Error first.**
  - Every file opened, socket started, and byte allocated must count for the errors.
  - The intention is to make failure visible and to treat operations that can fail as part of the design. How errors are represented, propagated, and handled still needs to be decided.
- **Explicitness, explicitness, and explicitness.**
  - Even if it is just a simple conversion, there needs to be correctness checks.
  - The goal is to make important behaviour apparent rather than relying on surprising implicit conversions or hidden assumptions. Explicitness should still be balanced against readability; adding ceremony is not automatically the same as adding safety.
- **Simplicity at the core of every approach.**
  - You could write code a year ago, return to it and immediately know what it does.
  - This is a goal for the language and its tools, not a promise that every implementation detail will be simple. The challenge is to keep the programming model understandable while the implementation grows in complexity.

These principles can come into tension. Strong checks can make code more verbose; a simple surface syntax can conceal difficult rules; and a system-oriented language may need to expose details that a higher-level language can hide. The project will need to decide where those trade-offs are worthwhile rather than treating any one principle as an absolute rule.

## 1. Syntax and Behaviour

The syntax is one of the first things that makes Addar recognisable, but the intention is not to replace English keywords with Darija words and call it a day.

I want to investigate how the language's linguistic inspiration can influence its conventions, terminology, and eventually the way its constructs fit together. Whether that produces a genuinely different programming experience is something that will have to be tested rather than assumed.

The following is an early sketch of what the language currently looks like. It is illustrative, not a final specification. Some of the syntax and semantics shown here may change.

```text
dar "blabla"; // Mandatory declaration of the module

// A structure with two fields and an initialisation block.
nesj No9ta {
    x: ra9m;
    y: ra9m;

    drja {
        x = 0;
        y = 0;
    }
};

// A function that takes two points and returns their sum.
dor za2id(n1: No9ta, n2: No9ta) -> No9ta {
    rje3 No9ta {
        n1.x + n2.x,
        n1.y + n2.y
    };
};

// Every executable program has an entry section.
// lmra7 is very much like "int main()" in C
lmra7 {
    dir a: No9ta = No9ta { 3, 5 };
    dir b: No9ta = No9ta { 7, 2 };

    dir result: No9ta = za2id(a, b);

    salon.kteb("Salam, 3alam!"); // salon is the proposed standard library
}
```

### 1.1 A Detailed Reading of the Sketch

The example is intended to show the broad shape of a program, not to establish a grammar. Read as a sketch, its parts fit together as follows.

**The module declaration** appears first:

```text
dar "blabla";
```

It gives the source unit an explicit module name. The project currently treats this declaration as mandatory. How modules relate to files, how one module uses another, and whether module names have to follow particular naming rules remain open questions.

**The structure declaration** introduces `No9ta`:

```text
nesj No9ta {
    x: ra9m;
    y: ra9m;
    // ...
};
```

The example describes `No9ta` as a point with two fields, `x` and `y`, each typed as `ra9m`. The keyword `nesj` is used for a user-defined structure in this sketch. The exact rules for field visibility, layout, construction, and whether structures are value types or reference types have not yet been determined.

**The initialisation block** appears inside that declaration:

```text
drja {
    x = 0;
    y = 0;
}
```

Its apparent purpose is to ensure that the fields receive deliberate initial values. That intent connects directly to the principle of avoiding values left in an undefined state. However, the example does not yet define when this block runs, whether it is a default initializer, whether it can accept parameters, or whether callers can supply different field values. Those details will affect both the type system and the runtime's construction model.

**The function definition** gives `za2id` two `No9ta` parameters and a `No9ta` return type:

```text
dor za2id(n1: No9ta, n2: No9ta) -> No9ta {
    rje3 No9ta {
        n1.x + n2.x,
        n1.y + n2.y
    };
};
```

The body constructs a new point-like value from the sums of the corresponding fields. The example therefore communicates a component-wise addition: the first result coordinate comes from the two `x` fields, and the second from the two `y` fields. This is the intended reading; the precise construction syntax and evaluation rules are not yet formalised.

**The entry section** begins with `lmra7`:

```text
lmra7 {
    // executable statements
}
```

It is intended to be the starting point for an executable program, roughly corresponding to the role commonly played by `main` in C. The analogy is about its role as an entry point; it does not imply that Addar has adopted C's return conventions, calling convention, or process-exit behaviour.

Within the entry section, the sketch constructs two points, calls `za2id`, and passes a string to `salon.kteb`. The names and structure of `salon` are proposed rather than final. The example does not yet specify how the function call is compiled, how a structure is passed, or exactly what output formatting `kteb` provides.

### 1.2 Primitive Types and Compound Values

Some of the currently considered primitive types are:

```text
hherf -> char like in C
ra9m -> int
ktba -> string
jm3 -> array
```

Their exact definitions and behaviour aren't fully defined yet. Each could require a substantial specification describing its representation, operations, and interactions with the rest of the language.

For instance, calling `hherf` a character-like type does not decide whether it represents a byte, a Unicode code point, or something else. Calling `ktba` a string does not specify its encoding, ownership, mutability, or lifetime. Calling `jm3` an array does not determine whether its length is fixed, whether it can grow, or how its elements are stored.

The sketch also introduces `No9ta`, which is a compound, user-defined type rather than one of the listed primitive types. How it relates to the primitive types, and how compound values are represented and passed to functions, are central questions for the compiler and future runtime.

From the sketch above, you can see the initial direction for the language:

- Modules are explicitly declared. (Mandatory in the current sketch.)
- Structures have an initialisation mechanism. (Mandatory in the current sketch.)
- Variables are explicitly declared and typed.
- Executable programs have a designated entry section.
- Initialisation should be deliberate rather than leaving values in an undefined state.

These are starting points. It is not yet certain whether the language will retain all of them, or any of them in their current form. Their purpose at this stage is to make the questions concrete enough to implement and evaluate.

## 2. Linguistic and Cultural Inspiration

The Moroccan influence is not intended to be limited to the vocabulary.

Moroccan culture has a strong visual and linguistic identity, from zellij and architectural patterns, to ornamentation and traditional clothing, musical instruments, and history. There is something interesting about taking inspiration from these forms of expression and applying it to a technical system that is usually designed around very different conventions.

I do not yet have a complete answer to how this influence should translate into the language's behaviour. For now, it is present in the syntax and the overall structure of an acceptable program. The intention is to make the influence more substantial than a collection of renamed constructs, but that is a design goal to explore, not an accomplishment to claim in advance.

This raises practical questions as well. A programming language needs to be readable by people with different levels of familiarity with Darija; source code needs to be editable, searchable, and diagnosable; and identifiers need consistent rules. The language will have to balance cultural expression with usability, accessibility, and technical precision.

The right answer may not be to make every construct look more like natural language. It may instead be a consistent vocabulary, a distinctive structure, or a set of conventions that make the language feel coherent. This part will evolve alongside the language itself, and should be judged through actual programs and feedback rather than intention alone.

## 3. Development Roadmap

The development of Addar is divided into four major phases, with an intermediate consolidation phase (1.5) between the initial language implementation and the substantial expansion of its existing VM and runtime.

This division exists primarily to keep the project manageable. I do not want to spend months designing and switching complex architectures and hypothetical behaviours for a language that does not yet have a working implementation.

The general idea is to establish the language first, let its implementation expose the problems and requirements, gather feedback, and then build the execution environment around them. The phases describe an order of investigation, not a guarantee that every milestone will be completed exactly as written. New evidence may change the plan.

---

### Phase 1 — Language Foundations and MVP

Establish the foundations of the language and produce an initial, executable implementation.

- Define the fundamental semantics: values, primitive types, expressions, statements, and evaluation rules.
- Establish scope and name-resolution rules, variable declarations, assignment, and function semantics.
- Define the initial value model, including copying, references, and the behaviour of values across function boundaries.
- Establish basic ownership and resource-management rules without prematurely committing to an elaborate memory model.
- Design the initial syntax and grammar, keeping the language consistent across its constructs.
- Implement the compiler frontend: lexer, parser, AST, semantic analysis, and diagnostics.
- Implement and refine the existing simple stack-based VM backend so it can execute a small, clearly defined subset of Addar.
- Establish semantic tests for the language and VM, so that each supported construct has expected behaviour and regressions are visible.

**Objective:** Produce a small but functional language whose frontend and stack-based VM agree on a defined, testable subset of Addar.

The central challenge in this phase is not the number of features. It is ensuring that a small set of features has defined behaviour and that the VM implements those rules consistently. The stack-based design provides a concrete execution model to test against, but it also raises questions about values, operand handling, control flow, and function calls. Those decisions should be made explicit as the supported subset grows, rather than inferred from whatever the first implementation happens to do.

### Phase 1.5 — Language Consolidation

Refine the language into a coherent design, addressing inconsistencies and requirements exposed by the initial implementation.

- Revisit and consolidate the type system and value semantics.
- Develop a more precise memory model, including allocation, value lifetimes, and the management of compound values.
- Establish resource-management semantics and determine how resources are acquired, used, and released.
- Develop the standard library around the language's actual needs.
- Refine error representation, propagation, and handling.
- Identify the responsibilities of the compiler, runtime, and underlying platform.
- Investigate which language features require runtime support and which can be implemented during compilation.
- Establish clear requirements for the next stages of the existing VM, including execution semantics, value representation, function calls, and runtime services.
- Document unresolved architectural questions and the constraints they impose on subsequent development.

**Objective:** Consolidate the language's semantics and establish sufficiently clear requirements to evolve the existing VM and runtime without designing around hypothetical features.

This phase is a deliberate checkpoint. Initial implementation tends to reveal that apparently small decisions—whether values are copied, how errors travel through calls, or who releases a resource—have consequences across many parts of a language. Consolidation provides space to resolve these questions before further VM and runtime development makes them more expensive to change.

The outcome should be a clearer boundary between what the language guarantees and what the implementation happens to do. That boundary will help determine which features need bytecode instructions, which belong in runtime services, and which can be handled entirely by the compiler.

### Phase 2 — VM and Runtime Development

Evolve Addar's existing simple stack-based virtual machine and develop the runtime around the language established in the previous phases.

- Define the VM's execution model and its relationship with the language's semantics.
- Review and extend the VM's instruction set and define the execution behaviour of each supported instruction.
- Establish value representation, operand-stack rules, and the management of execution state.
- Develop or refine the calling convention, call frames, local variables, and function invocation mechanisms as the language requires them.
- Implement the runtime services required by the language and make their boundary with the VM explicit.
- Establish the boundaries between bytecode, the VM, and runtime-managed functionality.
- Investigate bytecode validation, loading, and execution safety.
- Identify architectural invariants and interfaces that should remain stable as the VM evolves.
- Prototype uncertain mechanisms independently before committing to their implementation.

**Objective:** Grow the existing prototype into a functional VM capable of executing a meaningful subset of Addar, with an architecture grounded in the language's established requirements.

A VM is not valuable simply because it is a VM. The current stack-based backend is deliberately simple, and that simplicity is useful while the language is still being established. As it grows, it will bring decisions about its instruction set, value model, operand stack, calls, errors, loading, debugging, and maintenance. Its design should follow from Addar's needs: the semantics the language wants to guarantee, the programs it is expected to run, and the runtime services that cannot be handled by the compiler or VM alone.

The runtime is similarly more than a collection of helper functions. It will need clear responsibilities for values, calls, errors, and interaction with the host environment. How much of that belongs in the VM itself and how much in runtime services is one of the architectural questions this phase is meant to answer.

### Phase 3 — Advanced Language Features and Runtime Expansion

Extend the language and its execution environment beyond the initial implementation, introducing more complex capabilities as their semantics and implementation requirements become clear.

- Investigate concurrency and parallel execution models, including their implications for the language and VM.
- Explore object representation, object identity, and whether objects should be first-class entities within the VM.
- Investigate object-oriented programming, including classes and their possible place in the language.
- Further develop the VM's execution model and runtime infrastructure to accommodate more advanced language features.
- Design a safe interoperability mechanism for interacting with external languages and systems, beginning with C.
- Establish foreign-function interfaces and define the contracts governing calls across language boundaries.
- Develop mechanisms for safely acquiring, managing, and releasing external resources such as files, processes, and other operating-system resources.
- Revisit value semantics, including pass-by-value, pass-by-reference, copying, and the default behaviour of function parameters.
- Investigate additional memory-management strategies and runtime mechanisms as required by the language's evolution.
- Expand the standard library and execution capabilities accordingly.

**Objective:** Expand Addar into a more capable language while preserving consistency between its semantics, VM, and runtime.

The items in this phase are investigations, not commitments to include every feature. Concurrency, classes, object identity, and foreign-function interfaces each have wide-reaching consequences. Their value will depend on whether they solve real problems for Addar and whether the language can provide a coherent model for them.

Interoperability deserves particular care. Calling into C or an operating system can expose Addar programs to external conventions, lifetimes, error models, and unsafe operations. A useful interface will need to make those boundaries explicit and document what the language can and cannot guarantee across them.

### Phase 4 — Stabilisation and Beta Release

Consolidate the project into a usable and documented release, prioritising correctness, consistency, and the overall development experience.

- Stabilise the language specification, syntax, and semantics.
- Address outstanding compiler, VM, and runtime defects.
- Improve diagnostics, error reporting, and debugging capabilities.
- Refine the standard library and complete its documentation.
- Establish a reliable testing suite covering language semantics and execution behaviour.
- Validate consistent behaviour across the compiler frontend, VM, and runtime.
- Improve the web playground and its integration with the language toolchain.
- Finalise installation, distribution, and basic development tooling.
- Prepare documentation, examples, and introductory material.
- Establish compatibility expectations and document known limitations.

**Objective:** Deliver the first beta release of Addar: a usable, documented, and sufficiently stable language implementation.

A beta release would not mean that every feature is complete or that the design can never change. It would mean that the supported subset is clear, the implementation behaves consistently enough to use, and users can understand the limitations. Stabilisation is as much about communicating guarantees as it is about fixing defects.

---

## 4. Development Principles

The roadmap establishes a direction for the project, not an inflexible sequence of isolated tasks. Earlier decisions may be revisited when implementation exposes concrete problems or when new requirements invalidate existing assumptions.

A few principles should guide development throughout all phases:

- **Implementation-driven design:** Prefer decisions supported by working prototypes, experiments, and actual language requirements over speculative architectural planning.
- **Semantic consistency:** The behaviour of the language must remain coherent across its compiler frontend, VM, and runtime.
- **Incremental complexity:** Introduce mechanisms when they become necessary, rather than implementing infrastructure for features that may never materialise.
- **Explicit architectural boundaries:** Keep language semantics, compilation, execution, and runtime responsibilities distinguishable.
- **Controlled scope:** Each phase should have concrete objectives and deliverables. Features outside its scope should remain documented future considerations rather than distractions from current work.

The purpose of this division is not to prevent architectural changes, but to make them informed and manageable. Addar should develop from its working language and simple stack-based VM into a coherent execution environment, with each stage providing the knowledge and constraints required by the next.

## 5. Final Note

This roadmap is deliberately broad. It is not a detailed specification, nor does it attempt to predict every feature or architectural decision that will eventually become part of Addar.

It will be updated as development progresses, with implementation notes, experiments, design decisions, and observations documenting how the project evolves. The early sketches in this document are snapshots of direction, not promises that every keyword, feature, or architecture will survive unchanged.

For now, the priority is to kindle the first flame.
