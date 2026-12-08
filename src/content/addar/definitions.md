---
title: "Addar programming language syntax overview and structure of a valid program"
description: "A provisional overview of Addar's syntax, program structure, and a detailed walkthrough of a representative sample program."
date: 2026-11-28
---

## NOTE

> **Status: v0.1 Early Draft**
>
> This document describes an early stage of Addar's design. The syntax, semantics, and behaviour specified herein are provisional and may change as the language develops.
>
> Features not yet defined should be considered unspecified, not implicitly supported. Some constructs in the sample program below illustrate the current direction of the language but have not yet been formally specified. For the most recent design decisions and changes, consult the project's recent development notes and blog posts.

---

## 1. Introduction

Addar is a statically typed, systems-oriented programming language whose syntax draws inspiration from Moroccan Darija.

The project aims to explore the design of a programming language from its foundations: its syntax, type system, execution semantics, and eventual runtime environment.

Addar is intended to support the construction of small programs, with an emphasis on explicit behaviour and a predictable execution model. Its implementation is being developed alongside a dedicated virtual machine.

This document establishes the language's current foundations. It is not yet a complete formal specification. Where a rule is not described, its behaviour should be treated as undecided rather than inferred from another language.

## 2. Lexical Structure

A program is written as a sequence of lexical elements interpreted by the Addar compiler.

The language currently uses the following categories:

- Keywords
- Identifiers
- Integer literals
- String literals
- Character literals
- Operators
- Punctuation

The precise rules governing identifier formation, whitespace, comments, escape sequences, and source encoding remain under development.

### 2.1 Keywords

The following keywords are currently defined or used in the current design:

| Keyword | Purpose |
|---|---|
| `dar` | Module declaration |
| `lmra7` | Entry block |
| `dir` | Variable declaration |
| `dor` | Function definition |
| `ila` | If statement |
| `awla` | Else statement |
| `aawd` | For statement |
| `rje3` | Return statement |

The sample program also uses `f` as part of a loop header. Its status as a keyword, operator, or other syntactic marker has not yet been established. The set of reserved keywords may change during development.

### 2.2 Identifiers

Identifiers are used to name variables, functions, types, and other language entities.

In the examples in this document, names such as `za2id`, `n1`, `result`, and `abd` are identifiers. The complete rules for identifier formation, permitted characters, case sensitivity, and naming restrictions have not yet been established.

### 2.3 Literals

Addar currently supports integer literals and string literals. Character literals also appear in the language's developing design.

Integer literals are inferred to have the type `ra9m`. Examples include `0`, `3`, `5`, `10`, and `-99`. The negative sign in `-99` may be parsed as a unary operator applied to the literal `99`; the precise lexical and semantic rules for signed literals have not yet been specified.

String literals are shown between double quotes, for example `"Salam, 3alam!"`. Their escape sequences, encoding, mutability, and runtime representation remain unspecified.

## 3. Primitive Types

### 3.1 Numerical Types

#### 3.1.1 Integer Type

Addar currently provides one integer type:

| Type | Representation |
|---|---|
| `ra9m` | Signed 32-bit integer |

The type `ra9m` represents signed integer values using a 32-bit representation. Integer literals currently default to the type `ra9m`.

```addar
dir x: ra9m = 8;
```

The behaviour of arithmetic operations, including overflow, division, and conversion between numerical types, has not yet been specified.

#### 3.1.2 Floating-Point Types

Floating-point types have not yet been defined.

Their representation, precision, rounding behaviour, and interaction with integer types remain open design questions.

### 3.2 Boolean Type

Boolean types have not yet been defined. The representation of truth values, logical operations, and the conditions accepted by control-flow constructs remain unspecified.

The sample program uses the comparison `x > 10` as an if condition. This shows the intended shape of a comparison expression, but does not by itself define the result type of comparisons or the complete rules for conditions.

### 3.3 Character Type

Addar's developing design includes character literals written using single quotes and a backtick form. The exact distinction between these forms, and their accepted contents, remains to be clarified.

| Type | Representation |
|---|---|
| `hherf` | Signed 32-bit value (provisional) |

Character encoding, valid code-point range, escape syntax, and the relationship between a character and a string have not yet been specified.

### 3.4 String Type

The string type has not yet been formally defined.

Its representation, encoding, mutability, memory management, and supported operations remain under consideration.

## 4. Variables and Declarations

Variables are introduced using the keyword `dir`.

The current syntax supports an explicit type annotation and an initial value:

```addar
dir x: ra9m = 8;
```

In this form, `dir` begins a declaration, `x` is the declared name, `ra9m` is the explicit type, and `8` is the initializer. The semicolon marks the end of the declaration in the examples shown here.

The exact rules governing type inference, reassignment, variable scope, and mutability have not yet been established. In particular, the relationship between the default type of an integer literal and the inference of a variable's type remains to be specified.

The sample program declares several local variables inside the entry block. Each uses an explicit `ra9m` annotation, making the intended type visible at the point of declaration.

## 5. Expressions and Operators

Addar currently supports arithmetic expressions involving integer values. The following operator syntax has appeared in the language's development:

| Operator | Current intended operation |
|---|---|
| `+` | Addition |
| `-` | Subtraction; unary negation is also illustrated |
| `*` | Multiplication |
| `/` | Division |
| `>` | Greater-than comparison, illustrated but not fully specified |
| `..` | Range-like notation, illustrated in the loop example but not fully specified |

The complete operator set, precedence rules, associativity, operand constraints, evaluation order, and result types remain to be formally defined. For example, although `a + b` is used as an initializer and as a function return expression, this document does not establish overflow behaviour or whether expressions may have side effects.

## 6. Functions

Functions are declared using the keyword `dor`.

The language's function syntax, parameter types, return types, and invocation rules are under development. The keyword `rje3` is used to return a value from a function.

```addar
dor za2id(a: ra9m, b: ra9m) -> ra9m {
    rje3 a + b;
}
```

This example declares a function named `za2id` with two parameters, `a` and `b`, each annotated as `ra9m`. The arrow introduces the declared return type, also `ra9m`. The body contains a return statement whose expression adds the two parameters.

The semantics of function calls, argument evaluation, stack frames, recursion, and function failure have not yet been specified. The examples use a semicolon after a function's closing brace, but whether that semicolon is required in every context is also provisional.

## 7. Structures and Objects

Addar is intended to support user-defined structured types.

The syntax and semantics of structures, field declarations, construction, field access, and object behaviour remain under development. The distinction between structures and objects, if any, has not yet been established.

## 8. Iteration and Loops

Iteration and loop constructs have not yet been fully defined. The sample program illustrates a loop in the following form:

```addar
aawd abd f 0..15 {
    kteb(abd);
};
```

From its position in the program, this appears to be a loop with `abd` as an iteration variable and `0..15` as a range-like expression. In this sample, `f` appears between the variable and the range. The intended role of `f`, whether the range includes its upper endpoint, and whether `abd` is scoped to the loop body are all open questions. This interpretation is therefore descriptive of the example, not a formal rule.

The syntax and semantics of loop control, iteration order, termination, and interaction with function returns remain under development.

## 9. Program Semantics

This section describes the current outline of how Addar programs are expected to be structured. At this stage, only a small portion of the execution model has been established.

### 9.1 Module Declaration

The keyword `dar` introduces a module declaration. The minimal example uses a quoted name:

```addar
dar "example";
```

The exact rules for module naming, file-to-module relationships, imports, and module visibility have not yet been defined.

### 9.2 Entry Block

The keyword `lmra7` introduces the program's entry block:

```addar
lmra7 {
    rje3 0;
}
```

The entry block serves as the starting point of program execution. The precise requirements governing its return value, termination, and relationship with the runtime remain to be defined. The sample program below ends its entry block without an explicit `rje3` statement; whether that is valid and what result it produces are not specified here.

### 9.3 Evaluation

The rules governing expression evaluation have not yet been formally specified. These include evaluation order, variable lookup, arithmetic behaviour, comparison results, and the propagation of failures.

### 9.4 Output in the Sample

The sample uses calls to `kteb`, both with a single argument and with several comma-separated arguments. The example suggests that `kteb` is intended to display values, but its status and interface have not been established in the core language or standard library. It is therefore treated below as a function available to the sample, not as a formally defined built-in.

### 9.5 Memory and Resource Management

The language's memory model has not yet been defined. The representation and lifetime of values, allocation, deallocation, and resource management remain under development.

### 9.6 Errors and Failure

The language's failure model has not yet been established. The distinction between compile-time errors, runtime errors, and recoverable failures will be specified as the language develops.

## 10. The Standard Library

Addar's standard library is currently referred to as `salon`.

Its modules, functions, and interfaces remain under development. The standard library is intended to provide functionality that belongs outside the core language syntax. The sample's `kteb` call may eventually be specified as part of a library or runtime interface; this document does not assign it a definitive home.

## 11. The Smallest Executable Addar Program

The following is currently considered the smallest executable and correct Addar program:

```addar
dar "example";

lmra7 {
    rje3 0;
}
```

It declares a module named `example`, defines the entry block, and returns the integer literal `0`. This example establishes the minimal structure of an executable Addar program in the current design.

## 12. A Larger Sample Program

The following example combines a module declaration, a function, local variables, arithmetic, a loop, a conditional, and output calls. It is a representative illustration of the current syntax, not a complete conformance test: several constructs used here are still provisional or unspecified.

```addar
dar "blabla";

dor za2id(n1: ra9m, n2: ra9m) -> ra9m {
    rje3 n1 + n2;
};

lmra7 {
    dir a: ra9m = 3;
    dir b: ra9m = 5;
    dir x: ra9m = a + b;
    dir z: ra9m = -99;
    dir result: ra9m = za2id(a, b);

    aawd abd f 0..15 {
        kteb(abd);
    };

    ila x > 10 {
        kteb("éaze");
    } awla {
        kteb("azete");
    };

    kteb("Salam, 3alam!");
    kteb("x =", x);
    kteb("z =", z);
    kteb(result);
}
```

### 12.1 Module Name

```addar
dar "blabla";
```

The first line declares the module name as the string `"blabla"`. This places the module declaration before the function and entry block, matching the minimal program's overall organization. The naming rules and whether the string must correspond to a source filename have not been specified.

### 12.2 Function Definition

```addar
dor za2id(n1: ra9m, n2: ra9m) -> ra9m {
    rje3 n1 + n2;
};
```

The function is named `za2id`, a name that suggests addition. It accepts two parameters, `n1` and `n2`, and declares both as `ra9m`. The `-> ra9m` annotation states the intended return type.

Inside the body, `rje3` returns the expression `n1 + n2`. If the currently illustrated arithmetic behaves as expected, the function's purpose is to compute the sum of its inputs. The example later calls it with `a` and `b`.

The semicolon following the closing brace is included because it appears in the supplied sample. Whether function declarations require this terminator is not settled. The example also does not establish rules for parameter passing, type checking, or what happens if a function declared to return `ra9m` reaches the end of its body without returning a value.

### 12.3 Entry Block and Local Values

```addar
lmra7 {
    dir a: ra9m = 3;
    dir b: ra9m = 5;
    dir x: ra9m = a + b;
    dir z: ra9m = -99;
    dir result: ra9m = za2id(a, b);
    // ...
}
```

The `lmra7` block is the program's entry point. The declarations inside it introduce five explicitly typed values:

- `a` is initialized with the integer literal `3`.
- `b` is initialized with the integer literal `5`.
- `x` is initialized with the sum expression `a + b`.
- `z` is initialized with the negative-looking expression `-99`.
- `result` is initialized by calling `za2id` with `a` and `b` as arguments.

Based on the apparent intent of the example, `x` and `result` would both have the value `8`, and `z` would have the value negative ninety-nine. These are illustrative expected values, not a specification of the language's arithmetic or call semantics. Overflow, evaluation order, and the precise parsing of unary minus remain to be defined.

The declarations use `dir name: type = expression;`. This consistent form makes the declared type explicit. The example does not show whether a variable can be reassigned, whether names may be shadowed, or how long these values remain in scope.

### 12.4 Loop and Iteration Variable

```addar
aawd abd f 0..15 {
    kteb(abd);
};
```

This is the sample's loop construct. A cautious reading is that `aawd` begins a loop, `abd` names an iteration value, and `0..15` provides a range-like sequence. The marker `f` appears to connect the iteration variable and range, but its exact grammatical role is not yet defined.

The body contains `kteb(abd)`, which appears intended to display the current value of `abd` on each pass. If the range is interpreted as the integers from zero up to fifteen, the loop would display a sequence of values. However, the sample alone does not tell us whether the upper endpoint is included, whether iteration proceeds upward by one, or whether the range may be empty or descending. Those details must remain open until the loop is specified.

The `;` after the closing brace is retained from the sample. Its necessity after a control-flow block has not been established.

### 12.5 Conditional and Alternative Branch

```addar
ila x > 10 {
    kteb("éaze");
} awla {
    kteb("azete");
};
```

The keyword `ila` introduces a condition and its associated block. Here the condition is `x > 10`. The `awla` branch follows the first block and contains the alternative action.

Given the apparent values above, `x` is expected to be `8`, so the intended example would take the `awla` branch and call `kteb("azete")`. This description assumes ordinary greater-than behaviour and that the condition is accepted by `ila`; neither the comparison result type nor the complete condition rules have been formally specified.

The string `"éaze"` demonstrates a non-ASCII character inside a string literal. Its presence does not establish source encoding or runtime string encoding. The `awla` branch illustrates an else-like relationship, but further questions remain: whether an `awla` is optional, whether multiple branches are allowed, and how nested conditionals are grouped.

### 12.6 Output Calls

```addar
kteb("Salam, 3alam!");
kteb("x =", x);
kteb("z =", z);
kteb(result);
```

These calls suggest several intended uses of `kteb`:

1. Display a string by itself.
2. Display a string and a value together.
3. Display a numeric value by itself.

The example does not define separators, line endings, formatting rules, accepted argument types, or whether each call writes to a terminal, a log, or another output destination. It also does not establish whether `kteb` is a built-in function or a `salon` library function. Those are interface and runtime decisions that require a separate specification.

If the calls are intended to print each argument in a straightforward way, the output would communicate a greeting, the values of `x` and `z`, and the result of the addition function. Exact output text cannot be stated confidently until `kteb`'s formatting behaviour is defined.

### 12.7 Approximate Execution Story

Taken as an illustrative program, its intended execution can be described in this order:

1. The runtime loads the module named `blabla`.
2. The entry block begins.
3. The program initializes `a` to `3` and `b` to `5`.
4. It computes `x` from `a + b` and initializes `z` with `-99`.
5. It calls `za2id(a, b)` and stores the returned sum in `result`.
6. It enters the loop and calls `kteb` for each value produced by the range expression.
7. It compares `x` with `10` and executes one of the two conditional branches.
8. It makes four more output calls.
9. The entry block ends.

This sequence follows the order in which statements are written, as a reader would naturally interpret the example. The language has not yet formally promised a statement evaluation order or the exact runtime effects of these calls. The example also leaves the entry block without an explicit return; the resulting program status or exit code remains unspecified.

## 13. Reading the Example as a Validity Checklist

The larger example demonstrates the current outline of a complete source file:

- A module declaration appears first.
- A function definition appears before the entry block.
- The entry block is introduced with `lmra7`.
- Local values use `dir` and explicit `ra9m` annotations.
- The function call uses the declared parameter order and a matching pair of integer-typed variables.
- Control-flow constructs use braced blocks.
- Statements in the blocks are terminated with semicolons in the example.

This is a useful structural checklist, but it should not be mistaken for a definitive grammar. In particular, the loop marker `f`, range syntax, comparison semantics, output function, block terminators, and entry-block completion rules remain provisional. A compiler may accept only a subset of this example while implementation and specification are still evolving.

## 14. Open Questions

The following subjects remain unresolved and will be specified as the language develops:

- Floating-point and Boolean types
- Character and string representation
- Type inference and type conversion
- Variable mutability and scope
- Operator precedence and evaluation order
- Comparison result types and conditional requirements
- Function-call semantics and missing-return behaviour
- Structures and object behaviour
- Iteration syntax, range endpoints, and loop-variable scope
- The role of `f` in loop syntax
- The status and interface of `kteb`
- Memory and resource management
- Runtime failure semantics
- Entry-block termination and return behaviour
- Semicolon requirements after declarations and blocks
- Standard-library organisation

These questions are not incidental implementation details. They determine the language's observable behaviour and must be resolved before Addar can be considered fully specified.

---

*This document will evolve alongside the implementation. Its purpose is to record the language's current design, distinguish established rules from unresolved questions, and provide a reference against which the compiler and runtime can be developed.*
