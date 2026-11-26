---
title: "Addar programming language syntax overview and structure of a valid program."
description: "Discussing the syntax and what makes a program valid in Addar."
date: 2026-11-25
---

## NOTE

> **Status: v0.1 Early Draft**
>
> This document describes an early stage of Addar's design. The syntax, semantics, and behaviour specified herein are provisional and may change as the language develops.
>
> Features not yet defined should be considered unspecified, not implicitly supported. For the most recent design decisions and changes, consult the project's recent development notes and blog posts.

---

## 1. Introduction

Addar is a statically typed, systems-oriented programming language whose syntax draws inspiration from Moroccan Darija.

The project aims to explore the design of a programming language from its foundations: its syntax, type system, execution semantics, and eventual runtime environment.

Addar is intended to support the construction of small programs, with an emphasis on explicit behaviour and a predictable execution model. Its implementation is being developed alongside a dedicated virtual machine.

This document establishes the language's current foundations. It is not yet a complete formal specification.

## 2. Lexical Structure

A program is written as a sequence of lexical elements interpreted by the Addar compiler.

The language currently uses the following categories:

- Keywords
- Identifiers
- Integer literals
- String literals
- Operators
- Punctuation

The precise rules governing identifier formation, whitespace, comments, escape sequences, and source encoding remain under development.

### 2.1 Keywords

The following keywords are currently defined:

| Keyword | Purpose |
|   ---    |---|
| `dar` | Module declaration |
| `lmra7` | Entry block |
| `dir` | Variable declaration |
| `dor` | Function definition |
| `ila` | If statement |
| `awla` | Else statement |
| `aawd` | For statement |
| `rje3` | Return statement |

The set of reserved keywords may change during development.

### 2.2 Identifiers

Identifiers are used to name variables, functions, types, and other language entities.

The complete rules for identifier formation and naming restrictions have not yet been established.

### 2.3 Literals

Addar currently supports integer literals and string literals.

Integer literals are inferred to have the type `ra9m`.

The syntax and semantics of string literals, including escape sequences and character encoding, remain unspecified.

## 3. Primitive Types

### 3.1 Numerical Types

#### 3.1.1 Integer Type

Addar currently provides one integer type:

| Type | Representation |
|---|---|
| `ra9m` | Signed 32-bit integer |

The type `ra9m` represents signed integer values using a 32-bit representation.

Integer literals currently default to the type `ra9m`.

```addar
dir x: ra9m = 8;
```

The behaviour of arithmetic operations, including overflow, division, and conversion between numerical types, has not yet been specified.

#### 3.1.2 Floating-Point Types

Floating-point types have not yet been defined.

Their representation, precision, rounding behaviour, and interaction with integer types remain open design questions.

### 3.2 Boolean Type

Boolean types have not yet been defined.

The representation of truth values, logical operations, and the conditions accepted by control-flow constructs remain unspecified.

### 3.3 Character Type

Addar provides two kinds of a character literal, a single quotes one and a an `\``. 

| Type | Representation |
|---|---|
| `hherf` | Signed 32 |

### 3.4 String Type

The string type has not yet been formally defined.

Its representation, encoding, mutability, memory management, and supported operations remain under consideration.

## 4. Variables and Declarations

Variables are introduced using the keyword `dir`.

The current syntax supports an explicit type annotation and an initial value:

```addar
dir x: ra9m = 8;
```

The exact rules governing type inference, reassignment, variable scope, and mutability have not yet been established.

In particular, the relationship between the default type of an integer literal and the inference of a variable's type remains to be specified.

## 5. Expressions and Operators

Addar currently supports arithmetic expressions involving integer values.

The following operator syntax has appeared in the language's development:

| Operator | Current intended operation |
|---|---|
| `+` | Addition |
| `-` | Subtraction |
| `*` | Multiplication |
| `/` | Division |

The complete operator set, precedence rules, associativity, operand constraints, and evaluation order remain to be formally defined.

## 6. Functions

Functions are declared using the keyword `dor`.

The language's function syntax, parameter types, return types, and invocation rules are under development.

The keyword `rje3` is used to return a value from a function.

The following example illustrates the current direction of the syntax:

```addar
dor za2id(a: ra9m, b: ra9m) -> ra9m {
    rje3 a + b;
}
```

The semantics of function calls, argument evaluation, stack frames, recursion, and function failure have not yet been specified.

## 7. Structures and Objects

Addar is intended to support user-defined structured types.

The syntax and semantics of structures, field declarations, construction, field access, and object behaviour remain under development.

The distinction between structures and objects, if any, has not yet been established.

## 8. Iteration and Loops

Iteration and loop constructs have not yet been defined.

Their syntax, control-flow semantics, termination behaviour, and interaction with function returns remain open.

## 9. Program Semantics

This section defines how Addar programs behave when executed.

At the current stage, only a small portion of the execution model has been established.

### 9.1 Entry Block

The keyword `lmra7` introduces the program's entry block.

```addar
lmra7 {
    rje3 0;
}
```

The entry block serves as the starting point of program execution.

The precise requirements governing its return value, termination, and relationship with the runtime remain to be defined.

### 9.2 Evaluation

The rules governing expression evaluation have not yet been formally specified.

These include evaluation order, variable lookup, arithmetic behaviour, and the propagation of failures.

### 9.3 Memory and Resource Management

The language's memory model has not yet been defined.

The representation and lifetime of values, allocation, deallocation, and resource management remain under development.

### 9.4 Errors and Failure

The language's failure model has not yet been established.

The distinction between compile-time errors, runtime errors, and recoverable failures will be specified as the language develops.

## 10. The Standard Library

Addar's standard library is currently referred to as `salon`.

Its modules, functions, and interfaces remain under development.

The standard library is intended to provide functionality that belongs outside the core language syntax.

## 11. The Smallest Executable Addar Program

The following is currently considered the smallest executable and correct Addar program:

```addar
dar "example";

lmra7 {
    rje3 0;
}
```

It declares a module named `example`, defines the entry block, and returns the integer literal `0`.

This example establishes the minimal structure of an executable Addar program in the current design.

## 12. Open Questions

The following subjects remain unresolved and will be specified as the language develops:

- Floating-point and Boolean types
- Character and string representation
- Type inference and type conversion
- Variable mutability and scope
- Operator precedence and evaluation order
- Function-call semantics
- Structures and object behaviour
- Iteration and control flow
- Memory and resource management
- Runtime failure semantics
- Entry-block termination and return behaviour
- Standard-library organisation

These questions are not incidental implementation details. They determine the language's observable behaviour and must be resolved before Addar can be considered fully specified.

---

*This document will evolve alongside the implementation. Its purpose is to record the language's current design, distinguish established rules from unresolved questions, and provide a reference against which the compiler and runtime can be developed.*