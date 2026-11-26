---
title: "Addar programming language & runtime."
description: "An experimental systems programming language inspired from Moroccan local dialect darija with a dedicated runtime."
date: 2026-11-24
stack: ["C++"]
---

## The Motivation

In all honesty, Addar started with an aesthetic motivation. I wondered what a programming language with syntax, terminology, and perhaps some of its conventions inspired by Moroccan Darija and culture could eventually become.

It is, in that sense, both an artistic and a technical project. It brings together my interests in programming language design, linguistics, and culture, with the intention of turning what is ordinarily a social and linguistic construct into the basis of a technical system.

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
- To what extent does the choice of compilation target influence the language's design, sometimes in ways that are not immediately obvious?
- Is C a reasonable compilation target, or does it introduce too many opportunities for undefined behaviour and mismatched semantics?
- What does it actually take to build a compiler that uses C as its backend?

This project is an opportunity to investigate these questions through implementation rather than treating them as purely theoretical exercises.

At the moment, Addar is still in what I would call __*discovery mode*__. Its syntax, semantics, and overall design are not completely settled. I expect some of these decisions to emerge progressively, as different parts of the language are implemented and tested.

The initial implementation will use two execution paths: a TypeScript interpreter for the browser playground and a C code generator for native compilation written primarly in C++. The dedicated VM and runtime will come later once the language has developed enough to establish what they actually need to provide.

## What is Addar?

Addar is an experimental, statically typed, systems-oriented programming language inspired by Moroccan Darija.

The intention is to build something that offers a degree of safety and explicitness without necessarily exposing the programmer to the same level of low-level detail as C. Error handling, predictable behaviour, and a reasonably straightforward programming model are among its main design considerations.

It is not an attempt to replace established languages such as C, C++, Rust, or Go. There is little reason to pretend that a personal experimental project can compete with decades of engineering and development behind them.

The more interesting objective is to investigate a different set of design choices, see where they lead, and build something that is enjoyable and coherent to use.

## 0. Principles

- Error First.
    - Every file opened, socket stared, and byte allocated must count for the errors.
- Explicitness, Explicitness and Explicitness.
    - Even if it's just a simple conversion, there needs to be correctness checks.
- Simplicity at the core of every approach.
    - You could write code a year ago, return to it and immediately know what it does.

## 1. Syntax and Behaviour

The syntax is one of the first things that makes Addar recognisable, but the intention is not to replace English keywords with Darija words and call it a day.

I want to investigate how the language's linguistic inspiration can influence its conventions, terminology, and eventually the way its constructs fit together. Whether that produces a genuinely different programming experience is something that will have to be tested rather than assumed.

The following is an early sketch of what the language currently looks like. It is illustrative, not a final specification. Some of the syntax and semantics shown here may change.

```text
dar "blabla"; // Mandatory declaration of the module

// A structure with two fields and an initialisation block.
terz No9ta {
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

Some of the currently considered primitive types are:

```text
hherf -> char like in C
ra9m -> int
ktba -> string
jm3 -> array
```

Their exact definitions and behaviour aren't fully defined yet. As each needs a 10 page document stating how they work and interact.

But from the sketch above, you can see my initial visions for the language:

- Modules are explicitly declared. (Mandatory)
- Structures have an initialisation mechanism. (Mandatory)
- Variables are explicitly declared and typed.
- Executable programs have a designated entry section.
- Initialisation should be deliberate rather than leaving values in an undefined state.

These are starting points, not sure if the language will retain some of it, or any of it.

## 2. Linguistic and Cultural Inspiration

The Moroccan influence is not intended to be limited to the vocabulary.

Moroccan culture has a strong visual and linguistic identity, from zellij and architectural patterns, to ornamentation to traditional clothing, musical instruments, to the history.... There is something interesting about taking inspiration from these forms of expression and applying it to a technical system that is usually designed around very different conventions.

I do not yet have a complete answer to how this influence should translate into the language's behaviour, but for now, it will be in the syntax and overall structure of an acceptable program.

The intention is to make the influence more substantial than a collection of renamed constructs, this part will evolve alongside the language itself.

## 3. Development Roadmap

The development of Addar is divided into four major phases, with an intermediate consolidation phase (1.5) between the initial language implementation and the development of its VM and runtime.

This division exists primarily to keep the project manageable. I do not want to spend months designing and switching complex architectures and hypothetical behaviours for a language that does not yet have a working implementation.

The general idea is to establish the language first, let its implementation expose the problems and requirements, gather feedback and then build the execution environment around them.

---

### Phase 1 — Language Foundations and MVP

Establish the foundations of the language and produce an initial, executable implementation.

- Define the fundamental semantics: values, primitive types, expressions, statements, and evaluation rules.
- Establish scope and name-resolution rules, variable declarations, assignment, and function semantics.
- Define the initial value model, including copying, references, and the behaviour of values across function boundaries.
- Establish basic ownership and resource-management rules without prematurely committing to an elaborate memory model.
- Design the initial syntax and grammar, keeping the language consistent across its constructs.
- Implement the compiler frontend: lexer, parser, AST, semantic analysis, and diagnostics.
- Develop a minimal C transpiler as the first compilation backend.
- Implement a TypeScript interpreter to support execution through the web playground.
- Establish shared semantic tests to ensure that both execution paths behave consistently.

**Objective:** Produce a small but functional language that can be interpreted in the browser and transpiled into native executables.

### Phase 1.5 — Language Consolidation

Refine the language into a coherent design, addressing inconsistencies and requirements exposed by the initial implementation.

- Revisit and consolidate the type system and value semantics.
- Develop a more precise memory model, including allocation, value lifetimes, and the management of compound values.
- Establish resource-management semantics and determine how resources are acquired, used, and released.
- Develop the standard library around the language's actual needs.
- Refine error representation, propagation, and handling.
- Identify the responsibilities of the compiler, runtime, and underlying platform.
- Investigate which language features require runtime support and which can be implemented during compilation.
- Establish the requirements for the future VM, including execution semantics, value representation, function calls, and runtime services.
- Document unresolved architectural questions and the constraints they impose on subsequent development.

**Objective:** Consolidate the language's semantics and establish sufficiently clear requirements to begin developing its VM and runtime without designing around hypothetical features.

### Phase 2 — VM and Runtime Development

Begin developing Addar's virtual machine and runtime, using the language established in the previous phases as the basis for architectural decisions.

- Define the VM's execution model and its relationship with the language's semantics.
- Design the initial bytecode instruction set and its execution behaviour.
- Establish value representation, operand handling, and the management of execution state.
- Develop the calling convention, call frames, local variables, and function invocation mechanisms.
- Implement the initial VM and the runtime services required by the language.
- Establish the boundaries between bytecode, the VM, and runtime-managed functionality.
- Investigate bytecode validation, loading, and execution safety.
- Identify architectural invariants and interfaces that should remain stable as the VM evolves.
- Prototype uncertain mechanisms independently before committing to their implementation.

**Objective:** Produce a functional VM capable of executing a meaningful subset of Addar, with an architecture grounded in the language's established requirements.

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

### Phase 4 — Stabilisation and Beta Release

Consolidate the project into a usable and documented release, prioritising correctness, consistency, and the overall development experience.

- Stabilise the language specification, syntax, and semantics.
- Address outstanding compiler, VM, and runtime defects.
- Improve diagnostics, error reporting, and debugging capabilities.
- Refine the standard library and complete its documentation.
- Establish a reliable testing suite covering language semantics and execution behaviour.
- Validate consistency between the available compilation and execution targets.
- Improve the web playground and its integration with the language toolchain.
- Finalise installation, distribution, and basic development tooling.
- Prepare documentation, examples, and introductory material.
- Establish compatibility expectations and document known limitations.

**Objective:** Deliver the first beta release of Addar: a usable, documented, and sufficiently stable language implementation.

---

## 4. Development Principles

The roadmap establishes a direction for the project, not an inflexible sequence of isolated tasks. Earlier decisions may be revisited when implementation exposes concrete problems or when new requirements invalidate existing assumptions.

A few principles should guide development throughout all phases:

- **Implementation-driven design:** Prefer decisions supported by working prototypes, experiments, and actual language requirements over speculative architectural planning.
- **Semantic consistency:** The behaviour of the language must remain coherent across its interpreter, compiler, VM, and runtime.
- **Incremental complexity:** Introduce mechanisms when they become necessary, rather than implementing infrastructure for features that may never materialise.
- **Explicit architectural boundaries:** Keep language semantics, compilation, execution, and runtime responsibilities distinguishable.
- **Controlled scope:** Each phase should have concrete objectives and deliverables. Features outside its scope should remain documented future considerations rather than distractions from current work.

The purpose of this division is not to prevent architectural changes, but to make them informed and manageable. Addar should develop from a working language into a coherent execution environment, with each stage providing the knowledge and constraints required by the next.

## 5. LLMs and Code Assistance

Generative models and coding assistants are used throughout the project, primarily for discussion, investigation, feedback, and reviewing architectural decisions.

Their role is to assist with reasoning about the implementation, explore alternatives, identify potential problems, and provide guidance. They are not intended to make decisions on behalf of the project or to become a substitute for understanding the codebase.

Generated code may occasionally be used, particularly for repetitive or time-consuming tasks where doing everything manually offers little additional value. When that happens, the generated sections will be explicitly marked in the source.

For example:

```cpp
// The following code was generated.

ObjectA makeObjectA(...) {
    // ...
}

// End of generated code.
```

This distinction matters for two reasons:

1. To maintain the habit of understanding and taking responsibility for the code being written, rather than relying on models for everything.
2. To make it easier to identify and assess the influence of generated code when reviewing, debugging, or modifying the implementation.

The objective is not to avoid using these tools altogether, but to remain aware of where their contributions begin and end.

## 6. Final Note

This roadmap is deliberately broad. It is not a detailed specification, nor does it attempt to predict every feature or architectural decision that will eventually become part of Addar.

It will be updated as development progresses, with implementation notes, experiments, design decisions, and observations documenting how the project evolves.

For now, the priority is to kindle the first flame.