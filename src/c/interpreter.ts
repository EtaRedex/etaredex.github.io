export type TokenType = "identifier" | "number" | "string" | "symbol" | "eof";

export interface Token {
  type: TokenType;
  value: string | number;
  line: number;
  column: number;
}

export class AddarError extends Error {
  constructor(message: string, token?: Token, phase: "frontend" | "backend" | null = "frontend") {
    const location = token ? ` (line ${token.line}, column ${token.column})` : "";
    super(`[${phase}] ${message}${location}`);
    this.name = "AddarError";
  }
}

export interface Block {
  statements: Statement[];
}

export type Expr =
  | LiteralExpr
  | NameExpr
  | UnaryExpr
  | BinaryExpr
  | CallExpr
  | MemberExpr
  | ConstructExpr
  | RangeExpr
  | IfExpr;

export interface LiteralExpr {
  kind: "literal";
  value: string | number | boolean;
}

export interface NameExpr {
  kind: "name";
  name: string;
}

export interface UnaryExpr {
  kind: "unary";
  op: string;
  operand: Expr;
}

export interface BinaryExpr {
  kind: "binary";
  op: string;
  left: Expr;
  right: Expr;
}

export interface CallExpr {
  kind: "call";
  callee: Expr;
  args: Expr[];
}

export interface MemberExpr {
  kind: "member";
  object: Expr;
  name: string;
}

export interface ConstructExpr {
  kind: "construct";
  name: string;
  values: Expr[];
}

export interface RangeExpr {
  kind: "range";
  start?: Expr;
  end?: Expr;
  inclusive: boolean;
}

export interface ArrExpr {
    kind: "array";
    size: number;
    elements: Expr[];
}

export interface IfExpr {
  kind: "if";
  condition: Expr;
  thenBlock: Block;
  elseBlock?: Block;
}

export interface IfStmt {
  kind: "if";
  condition: Expr;
  thenBlock: Block;
  elseBlock?: Block;
}

export type Statement =
  | VarStmt
  | ReturnStmt
  | ExprStmt
  | ForStmt
  | WhileStmt
  | IfStmt;

export interface VarStmt {
  kind: "var";
  name: string;
  type: string;
  value: Expr;
  mutable: boolean;
}

export interface ReturnStmt {
  kind: "return";
  value?: Expr;
}

export interface ExprStmt {
  kind: "expr";
  expr: Expr;
}

export interface ForStmt {
  kind: "for";
  variable: string;
  iterable: Expr;
  body: Block;
}

export interface WhileStmt {
  kind: "while";
  condition: Expr;
  body: Block;
}

export interface Field {
  name: string;
  type: string;
}

export interface StructDecl {
  kind: "struct";
  name: string;
  fields: Map<string, string>;
  defaults: Record<string, Expr>;
}

export interface FunctionDecl {
  kind: "function";
  name: string;
  params: Field[];
  returnType: string;
  body: Block;
}

export interface MainDecl {
  kind: "main";
  body: Block;
}

export interface ModuleDecl {
  kind: "module";
  name: string;
}

export interface Program {
  kind: "program";
  main: MainDecl;
  declarations: Array<StructDecl | FunctionDecl | MainDecl | ModuleDecl>;
}

const MULTI_CHAR_SYMBOLS = [
  "..=",
  "->",
  "==",
  "!=",
  "<=",
  ">=",
  "<<",
  ">>",
  "&&",
  "||",
  "..",
] as const;

const SINGLE_CHAR_SYMBOLS = new Set(
  "{}()[]:;,.=+-*/%<>!&|^~@"
);

export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  let line = 1;
  let column = 1;

  const current = (offset = 0) => source[index + offset] ?? "";
  const advance = () => {
    const char = current();
    index++;
    if (char === "\n") {
      line++;
      column = 1;
    } else {
      column++;
    }
    return char;
  };

  const push = (
    type: TokenType,
    value: string | number,
    tokenLine: number,
    tokenColumn: number,
  ) => tokens.push({ type, value, line: tokenLine, column: tokenColumn });

  const isDigit = (c: string) => c >= "0" && c <= "9";
  const isIdentifierStart = (c: string) =>
    (c >= "a" && c <= "z") ||
    (c >= "A" && c <= "Z") ||
    c === "_";
  const isIdentifierPart = (c: string) =>
    isIdentifierStart(c) || isDigit(c);

  while (index < source.length) {
    const c = current();
    const tokenLine = line;
    const tokenColumn = column;

    if (c === " " || c === "\t" || c === "\r") {
      advance();
      continue;
    }

    if (c === "\n") {
      advance();
      continue;
    }

    if (c === "/" && current(1) === "/") {
      while (index < source.length && current() !== "\n") advance();
      continue;
    }

    if (c === "/" && current(1) === "*") {
      advance();
      advance();
      while (index < source.length && !(current() === "*" && current(1) === "/")) {
        advance();
      }
      if (index >= source.length) {
        throw new AddarError("Unterminated block comment", {
          type: "eof", value: "<eof>", line, column,
        });
      }
      advance();
      advance();
      continue;
    }

    // String literal.
    if (c === '"') {
      advance();
      let value = "";
      let closed = false;

      while (index < source.length) {
        const ch = current();

        if (ch === '"') {
          advance();
          closed = true;
          break;
        }

        if (ch === "\n") {
          throw new AddarError("Unterminated string literal", {
            type: "string", value, line: tokenLine, column: tokenColumn,
          });
        }

        if (ch === "\\") {
          advance();
          const escaped = current();
          const escapes: Record<string, string> = {
            n: "\n",
            t: "\t",
            r: "\r",
            '"': '"',
            "\\": "\\",
            "0": "\0",
          };

          if (!(escaped in escapes)) {
            throw new AddarError(`Unknown escape sequence \\${escaped}`, {
              type: "string", value, line, column,
            });
          }

          value += escapes[escaped];
          advance();
          continue;
        }

        value += advance();
      }

      if (!closed) {
        throw new AddarError("Unterminated string literal", {
          type: "string", value, line: tokenLine, column: tokenColumn,
        });
      }

      push("string", value, tokenLine, tokenColumn);
      continue;
    }

    if (isDigit(c)) {
      let text = "";
      while (isDigit(current())) text += advance();

      if (current() === "." && isDigit(current(1))) {
        text += advance();
        while (isDigit(current())) text += advance();
      }

      const value = Number(text);
      if (!Number.isFinite(value)) {
        throw new AddarError(`Invalid numeric literal '${text}'`, {
          type: "number", value: text, line: tokenLine, column: tokenColumn,
        });
      }

      push("number", value, tokenLine, tokenColumn);
      continue;
    }

    if (isIdentifierStart(c)) {
      let value = "";
      while (isIdentifierPart(current())) value += advance();
      push("identifier", value, tokenLine, tokenColumn);
      continue;
    }

    let matched: string | undefined;
    for (const symbol of MULTI_CHAR_SYMBOLS) {
      if (source.startsWith(symbol, index)) {
        matched = symbol;
        break;
      }
    }

    if (matched) {
      for (let n = 0; n < matched.length; n++) advance();
      push("symbol", matched, tokenLine, tokenColumn);
      continue;
    }

    if (SINGLE_CHAR_SYMBOLS.has(c)) {
      advance();
      push("symbol", c, tokenLine, tokenColumn);
      continue;
    }

    throw new AddarError(`Unexpected character '${c}'`, {
      type: "symbol", value: c, line: tokenLine, column: tokenColumn,
    });
  }

  tokens.push({ type: "eof", value: "<EOF>", line, column });
  return tokens;
}

class Parser {
  private current = 0;
  private mainDec: MainDecl | null = null;

  constructor(private readonly tokens: Token[]) {}

  private peek(offset = 0): Token {
    return this.tokens[Math.min(this.current + offset, this.tokens.length - 1)];
  }

  private isAtEnd(): boolean {
    return this.peek().type === "eof";
  }

  private check(value: string): boolean {
    return String(this.peek().value) === value;
  }

  private checkType(type: TokenType): boolean {
    return this.peek().type === type;
  }

  private advance(): Token {
    const token = this.peek();
    if (!this.isAtEnd()) this.current++;
    return token;
  }

  private match(...values: string[]): boolean {
    if (!values.some(value => this.check(value))) return false;
    this.advance();
    return true;
  }

  private expect(value: string): Token {
    if (this.check(value)) return this.advance();
    throw new AddarError(
      `Expected '${value}', found '${this.peek().value}'`,
      this.peek(),
    );
  }

  private expectType(type: TokenType, message: string): Token {
    if (this.checkType(type)) return this.advance();
    throw new AddarError(message, this.peek());
  }

  private identifier(message = "Expected an identifier"): string {
    return String(this.expectType("identifier", message).value);
  }

  parse(): Program {
    const declarations: Program["declarations"] = [];

    while (!this.isAtEnd()) {
      if (this.match("dar")) {
        const name = String(this.expectType("string", "Expected module string").value);
        this.expect(";");
        declarations.push({ kind: "module", name });
      } else if (this.match("nasj")) {
        declarations.push(this.parseStruct());
      } else if (this.match("dor")) {
        declarations.push(this.parseFunction());
      } else if (this.match("lmra7")) {
        if (this.mainDec) {
          throw new AddarError("Only one entry (lmra7) function allowed", this.peek());
        }
        this.mainDec = { kind: "main", body: this.parseBlock() };
      } else {
        throw new AddarError(
          `Unexpected top-level token '${this.peek().value}'`,
          this.peek(),
        );
      }
    }

    return { kind: "program", main: this.mainDec, declarations };
  }

  private parseStruct(): StructDecl {
    const name = this.identifier("Expected structure name");
    this.expect("{");

    const fields: Map<string, string> = new Map();
    const defaults: Record<string, Expr> = {};

    while (!this.check("}") && !this.isAtEnd()) {
      if (this.match("drja")) {
        this.expect("{");
        while (!this.check("}") && !this.isAtEnd()) {
          const field = this.identifier("Expected default field name");
          this.expect("=");
          defaults[field] = this.parseExpression();
          this.expect(";");
        }
        this.expect("}");
      } else {
        const field = this.identifier("Expected field name");
        this.expect(":");
        const type = this.identifier("Expected field type");
        this.expect(";");
        fields.set(field, type);
      }
    }

    this.expect("}");
    this.match(";");
    return { kind: "struct", name, fields, defaults };
  }

  private parseFunction(): FunctionDecl {
    const name = this.identifier("Expected function name");
    this.expect("(");

    const params: Field[] = [];
    if (!this.check(")")) {
      do {
        const param = this.identifier("Expected parameter name");
        this.expect(":");
        const type = this.identifier("Expected parameter type");
        params.push({ name: param, type });
      } while (this.match(","));
    }

    this.expect(")");
    this.expect("->");
    const returnType = this.identifier("Expected return type");
    const body = this.parseBlock();
    this.match(";");

    return { kind: "function", name, params, returnType, body };
  }

  private parseBlock(): Block {
    this.expect("{");
    const statements: Statement[] = [];

    while (!this.check("}") && !this.isAtEnd()) {
      statements.push(this.parseStatement());
    }

    this.expect("}");
    return { statements };
  }

  private parseStatement(): Statement {
    if (this.match("dir")) {
      const name = this.identifier("Expected variable name");
      this.expect(":");
      const type = this.identifier("Expected variable type"); 
      this.expect("=");
      const value = this.parseExpression();
      this.expect(";");
      return { kind: "var", name, type, value, mutable: false };
    }

    if (this.match("rje3")) {
      const value = this.check(";") ? undefined : this.parseExpression();
      this.expect(";");
      return { kind: "return", value };
    }

    if (this.match("aawd")) {
      const variable = this.identifier("Expected loop variable");
      this.expect("f");
      const iterable = this.parseExpression();
      const body = this.parseBlock();
      this.expect(";");
      return { kind: "for", variable, iterable, body };
    }

    if (this.match("ila")) {
        console.log(this.peek());
        const l = this.parseIfExpression();
        this.expect(";");
        return l;
    }

    const expr = this.parseExpression();
    // Permit a final expression without ';' immediately before a block close.
    if (!this.match(";") && !this.check("}")) {
      throw new AddarError("Expected ';' after expression", this.peek());
    }
    return { kind: "expr", expr };
  }

  /*
   * Pratt parser.
   * Each infix operator has a left and right binding power.
   * Higher binding power means tighter binding.
   */
  private readonly bindingPower: Record<string, [number, number]> = {
    "=": [10, 9], // right-associative assignment
    "||": [20, 21],
    "&&": [30, 31],
    "|": [35, 36],
    "^": [37, 38],
    "&": [39, 40],
    "==": [45, 46],
    "!=": [45, 46],
    "<": [50, 51],
    "<=": [50, 51],
    ">": [50, 51],
    ">=": [50, 51],
    "<<": [55, 56],
    ">>": [55, 56],
    "..": [60, 61],
    "..=": [60, 61],
    "+": [70, 71],
    "-": [70, 71],
    "*": [80, 81],
    "/": [80, 81],
    "%": [80, 81],
  };

  private parseExpression(mbp = 0): Expr {
    let left = this.parsePrefix();

    while (true) {
      // Postfix operators bind more tightly than every infix operator.
      if (this.check("(") && 100 >= mbp) {
        left = this.parseCall(left);
        continue;
      }

      if (this.match(".")) {
        if (100 < mbp) break;
        left = {
          kind: "member",
          object: left,
          name: this.identifier("Expected member name after '.'"),
        };
        continue;
      }

      const op = String(this.peek().value);
      const bp = this.bindingPower[op];
      if (!bp || bp[0] < mbp) break;

      this.advance();

      if (op === ".." || op === "..=") {
        // Ranges are non-associative: a..b..c is rejected.
        const end = this.isRangeTerminator() ? undefined : this.parseExpression(bp[1]);
        left = {
          kind: "range",
          start: left,
          end,
          inclusive: op === "..=",
        };

        if (this.check("..") || this.check("..=")) {
          throw new AddarError("Range operators cannot be chained", this.peek());
        }
        continue;
      }

      const right = this.parseExpression(bp[1]);
      left = { kind: "binary", op, left, right };
    }

    return left;
  }

  private parsePrefix(): Expr {
    if (this.match("!", "-", "+", "~")) {
      const op = String(this.tokens[this.current - 1].value);
      return { kind: "unary", op, operand: this.parseExpression(90) };
    }

    // Open-start ranges: ..end, ..=end, .. and ..=
    if (this.match("..", "..=")) {
      const op = String(this.tokens[this.current - 1].value);
      const end = this.isRangeTerminator() ? undefined : this.parseExpression(61);
      return { kind: "range", start: undefined, end, inclusive: op === "..=" };
    }

    

    if (this.match("(")) {
      const expr = this.parseExpression();
      this.expect(")");
      return expr;
    }

    if (this.checkType("number") || this.checkType("string")) {
      const token = this.advance();
      return { kind: "literal", value: token.value as number | string };
    }

    if (this.checkType("identifier")) {
      const name = this.identifier();

      if (name === "true") return { kind: "literal", value: true };
      if (name === "false") return { kind: "literal", value: false };

      if (this.match("{")) {
        const values: Expr[] = [];
        if (!this.check("}")) {
          do {
            values.push(this.parseExpression());
          } while (this.match(","));
        }
        this.expect("}");
        return { kind: "construct", name, values };
      }

      return { kind: "name", name };
    }

    throw new AddarError(
      `Expected expression, found '${this.peek().value}'`,
      this.peek(),
    );
  }

  private parseIfExpression(): IfStmt {
    const condition = this.parseExpression();
    const thenBlock = this.parseBlock();
    let elseBlock: Block | undefined;

    if (this.match("awla")) {
      elseBlock = this.parseBlock();
    }

    return { kind: "if", condition, thenBlock, elseBlock };
  }

  private parseCall(callee: Expr): Expr {
    this.expect("(");
    const args: Expr[] = [];

    if (!this.check(")")) {
      do {
        args.push(this.parseExpression());
      } while (this.match(","));
    }

    this.expect(")");
    return { kind: "call", callee, args };
  }

  private isRangeTerminator(): boolean {
    return (
      this.check(";") ||
      this.check("}") ||
      this.check(")") ||
      this.check("]") ||
      this.check(",") ||
      this.check("eof")
    );
  }
}

export function parse(source: string): Program {
  return new Parser(tokenize(source)).parse();
}

export function dumpTokens(source: string): string {
  return tokenize(source)
    .map(token => `${token.type}: ${token.value} (${token.line}:${token.column})`)
    .join("\n");
}

export function dumpAst(source: string): string {
  return JSON.stringify(parse(source), null, 2);
}


type AddarType =
    | { kind: "ra9m" }
    | { kind: "ktba" }
    | { kind: "wach" }
    | { kind: "walo" }
    | { kind: "mjl" }
    | { kind: "struct"; name: string }
    | { kind: "range"; element: AddarType };

const RA9M: AddarType = { kind: "ra9m" };
const KTBA: AddarType = { kind: "ktba" };
const WACH: AddarType = { kind: "wach" };
const WALO: AddarType = { kind: "walo" };
const MJL: AddarType = { kind: "mjl" };

function sameType(a: AddarType, b: AddarType): boolean {
    if (a.kind !== b.kind) return false;

    if (a.kind === "struct" && b.kind === "struct")
        return a.name === b.name;

    if (a.kind === "range" && b.kind === "range")
        return sameType(a.element, b.element);

    return true;
}

function typeName(type: AddarType): string {
    switch (type.kind) {
        case "ra9m": return "ra9m";
        case "ktba": return "ktba";
        case "wach": return "wach";
        case "walo": return "walo";
        case "mjl": return "mjl";
        case "struct": return type.name;
        case "range": return `mjl<${typeName(type.element)}>`;
    }
}

function resolveType(name: string): AddarType {
    switch (name) {
        case "ra9m": return RA9M;
        case "ktba": return KTBA;
        case "wach": return WACH;
        case "walo": return WALO;
        case "mjl": return MJL;
        default: return { kind: "struct", name };
    }
}

interface VariableSymbol {
    type: AddarType;
    mutable: boolean;
}

interface FunctionSymbol {
    params: AddarType[];
    returnType: AddarType;
    native: boolean;
}

interface StructSymbol {
    fields: Map<string, AddarType>;
}

class TypeEnvironment {
    variables: Map<string, VariableSymbol>;
    functions: Map<string, FunctionSymbol>;
    structs: Map<string, StructSymbol>;

    constructor(
        variables = new Map<string, VariableSymbol>(),
        functions = new Map<string, FunctionSymbol>(),
        structs = new Map<string, StructSymbol>()
    ) {
        this.variables = variables;
        this.functions = functions;
        this.structs = structs;
    }

    child(): TypeEnvironment {
        return new TypeEnvironment(
            new Map(this.variables),
            this.functions,
            this.structs
        );
    }

    defineVariable(name: string, symbol: VariableSymbol): void {
        if (this.variables.has(name))
            throw new Error(`Variable '${name}' already declared`);

        this.variables.set(name, symbol);
    }

    getVariable(name: string): VariableSymbol {
        const symbol = this.variables.get(name);

        if (!symbol)
            throw new Error(`Undefined variable '${name}'`);

        return symbol;
    }

    getFunction(name: string): FunctionSymbol {
        const symbol = this.functions.get(name);

        if (!symbol)
            throw new Error(`Undefined function '${name}'`);

        return symbol;
    }

    getStruct(name: string): StructSymbol {
        const symbol = this.structs.get(name);

        if (!symbol)
            throw new Error(`Undefined struct '${name}'`);

        return symbol;
    }
}

class TypeChecker {
    private global: TypeEnvironment;
    private currentReturnType: AddarType = WALO;

    constructor() {
        this.global = new TypeEnvironment();

        this.global.functions.set("kteb", {
            params: [],
            returnType: WALO,
            native: true
        });
    }

    check(program: Program): void {
        this.registerStructs(program);
        this.registerFunctions(program);
        this.checkFunctions(program);
        this.checkMain(program);
    }

    private registerStructs(program: Program): void {
        for (const declaration of program.declarations) {
            if (declaration.kind !== "struct") continue;

            if (this.global.structs.has(declaration.name))
                throw new Error(
                    `Struct '${declaration.name}' already declared`
                );

            const fields = new Map<string, AddarType>();

            // for (const field of declaration.fields) {
            //     if (fields.has(field))
            //         throw new Error(
            //             `Duplicate field '${field.name}' in '${declaration.name}'`
            //         );

            //     fields.set(field.name, resolveType(field.type));
            // }

            this.global.structs.set(declaration.name, { fields });
        }
    }

    private registerFunctions(program: Program): void {
        for (const declaration of program.declarations) {
            if (declaration.kind !== "function") continue;

            if (this.global.functions.has(declaration.name))
                throw new Error(
                    `Function '${declaration.name}' already declared`
                );

            this.global.functions.set(declaration.name, {
                params: declaration.params.map(
                    parameter => resolveType(parameter.type)
                ),
                returnType: resolveType(declaration.returnType),
                native: false
            });
        }
    }

    private checkFunctions(program: Program): void {
        for (const declaration of program.declarations) {
            if (declaration.kind !== "function") continue;

            const environment = this.global.child();

            for (const parameter of declaration.params) {
                environment.defineVariable(parameter.name, {
                    type: resolveType(parameter.type),
                    mutable: false
                });
            }

            this.currentReturnType = resolveType(
                declaration.returnType
            );

            this.checkBlock(declaration.body, environment);
        }
    }

    private checkMain(program: Program): void {
        const main = program.main;
        if (!main) return;

        this.currentReturnType = WALO;

        this.checkBlock(main.body, this.global.child());
    }

    private checkBlock(
        block: Block,
        environment: TypeEnvironment
    ): void {
        const local = environment.child();

        for (const statement of block.statements)
            this.checkStatement(statement, local);
    }

    private checkStatement(
        statement: Statement,
        environment: TypeEnvironment
    ): void {
        switch (statement.kind) {
            case "var": {
                const type = this.checkExpression(
                    statement.value,
                    environment
                );

                const declaredType = statement.type
                    ? resolveType(statement.type)
                    : type;

                this.requireSameType(
                    declaredType,
                    type,
                    "Variable initializer"
                );

                environment.defineVariable(statement.name, {
                    type: declaredType,
                    mutable: statement.mutable
                });

                return;
            }

            case "return": {
                const actual = statement.value
                    ? this.checkExpression(statement.value, environment)
                    : WALO;

                this.requireSameType(
                    this.currentReturnType,
                    actual,
                    "Return value"
                );

                return;
            }

            case "expr":
                this.checkExpression(statement.expr, environment);
                return;

            case "while": {
                const condition = this.checkExpression(
                    statement.condition,
                    environment
                );

                this.requireSameType(WACH, condition, "While condition");

                this.checkBlock(statement.body, environment);
                return;
            }

            case "for": {
                const iterable = this.checkExpression(
                    statement.iterable,
                    environment
                );

                if (iterable.kind !== "range")
                    throw new Error(
                        "For loop requires an iterable range"
                    );

                const loopEnvironment = environment.child();

                loopEnvironment.defineVariable(statement.variable, {
                    type: iterable.element,
                    mutable: false
                });

                this.checkBlock(statement.body, loopEnvironment);
                return;
            }
        }
    }

    private checkExpression(
        expression: Expr,
        environment: TypeEnvironment
    ): AddarType {
        switch (expression.kind) {
            case "literal":
                if (typeof expression.value === "number") return RA9M;
                if (typeof expression.value === "string") return KTBA;
                if (typeof expression.value === "boolean") return WACH;
                throw new Error("Unsupported literal");

            case "name":
                return environment.getVariable(expression.name).type;

            case "unary": {
                const operand = this.checkExpression(
                    expression.operand,
                    environment
                );

                switch (expression.op) {
                    case "-":
                    case "~":
                        this.requireSameType(RA9M, operand, "Unary operand");
                        return RA9M;

                    case "!":
                        this.requireSameType(WACH, operand, "Unary operand");
                        return WACH;

                    default:
                        throw new Error(
                            `Unknown unary operator '${expression.op}'`
                        );
                }
            }

            case "binary": {
                const left = this.checkExpression(
                    expression.left,
                    environment
                );

                const right = this.checkExpression(
                    expression.right,
                    environment
                );

                return this.checkBinary(
                    expression.op,
                    left,
                    right
                );
            }

            case "call": {
                if (expression.callee.kind !== "name")
                    throw new Error("Only named function calls are supported");

                const name = expression.callee.name;
                const functionSymbol = environment.getFunction(name);

                const argsTypes = expression.args.map(
                    argument => this.checkExpression(argument, environment)
                );

                if (functionSymbol.native && name === "kteb") {
                    for (const type of argsTypes) {
                        if (
                            !sameType(type, RA9M) &&
                            !sameType(type, KTBA) &&
                            !sameType(type, WACH)
                        ) {
                            throw new Error(
                                `Cannot print value of type '${typeName(type)}'`
                            );
                        }
                    }

                    return WALO;
                }

                if (
                    argsTypes.length !==
                    functionSymbol.params.length
                ) {
                    throw new Error(
                        `Function '${name}' expects ` +
                        `${functionSymbol.params.length} args, ` +
                        `received ${argsTypes.length}`
                    );
                }

                for (let i = 0; i < argsTypes.length; i++) {
                    this.requireSameType(
                        functionSymbol.params[i],
                        argsTypes[i],
                        `Argument ${i + 1} of '${name}'`
                    );
                }

                return functionSymbol.returnType;
            }

            case "member": {
                const objectType = this.checkExpression(
                    expression.object,
                    environment
                );

                if (objectType.kind !== "struct")
                    throw new Error(
                        `Cannot access member of '${typeName(objectType)}'`
                    );

                const struct = environment.getStruct(objectType.name);
                const memberType = struct.fields.get(expression.name);

                if (!memberType)
                    throw new Error(
                        `Struct '${objectType.name}' has no field ` +
                        `'${expression.name}'`
                    );

                return memberType;
            }

            case "construct": {
                const struct = environment.getStruct(expression.name);
                console.log(struct, expression.values);
                for (const [fieldName, value] of Object.entries(
                    expression.values
                )) {
                    const expected = struct.fields.values().toArray()[Number(fieldName)];
                    console.log(fieldName, value, expected, struct.fields);

                    if (!expected)
                        throw new Error(
                            `Unknown field '${fieldName}' in '${expression.name}'`
                        );

                    const actual = this.checkExpression(value, environment);

                    this.requireSameType(
                        expected,
                        actual,
                        `Field '${fieldName}'`
                    );
                }

                return {
                    kind: "struct",
                    name: expression.name
                };
            }

            case "range": {
                const start = expression.start
                    ? this.checkExpression(expression.start, environment)
                    : RA9M;

                const end = expression.end
                    ? this.checkExpression(expression.end, environment)
                    : RA9M;

                this.requireSameType(RA9M, start, "Range start");
                this.requireSameType(RA9M, end, "Range end");

                return { kind: "range", element: RA9M };
            }

            case "if": {
                const condition = this.checkExpression(
                    expression.condition,
                    environment
                );

                this.requireSameType(WACH, condition, "If condition");

                const thenType = this.checkBlockValue(
                    expression.thenBlock,
                    environment
                );

                if (!expression.elseBlock)
                    return WALO;

                const elseType = this.checkBlockValue(
                    expression.elseBlock,
                    environment
                );

                this.requireSameType(
                    thenType,
                    elseType,
                    "If branches"
                );

                return thenType;
            }
        }
    }

    private checkBlockValue(
        block: Block,
        environment: TypeEnvironment
    ): AddarType {
        const local = environment.child();
        let result: AddarType = WALO;

        for (const statement of block.statements) {
            if (statement.kind === "expr") {
                result = this.checkExpression(
                    statement.expr,
                    local
                );
            } else {
                this.checkStatement(statement, local);
                result = WALO;
            }
        }

        return result;
    }

    private checkBinary(
        operator: string,
        left: AddarType,
        right: AddarType
    ): AddarType {
        const arithmetic = ["+", "-", "*", "/", "%"];
        const comparison = ["<", ">", "<=", ">="];
        const equality = ["==", "!="];
        const bitwise = ["&", "|", "^", "<<", ">>"];
        const logical = ["&&", "||"];

        this.requireSameType(left, right, `Operator '${operator}'`);

        if (arithmetic.includes(operator)) {
            this.requireSameType(RA9M, left, operator);
            return RA9M;
        }

        if (comparison.includes(operator)) {
            this.requireSameType(RA9M, left, operator);
            return WACH;
        }

        if (equality.includes(operator))
            return WACH;

        if (bitwise.includes(operator)) {
            this.requireSameType(RA9M, left, operator);
            return RA9M;
        }

        if (logical.includes(operator)) {
            this.requireSameType(WACH, left, operator);
            return WACH;
        }

        throw new Error(`Unsupported binary operator '${operator}'`);
    }

    private requireSameType(
        expected: AddarType,
        actual: AddarType,
        context: string
    ): void {
        if (!sameType(expected, actual)) {
            throw new Error(
                `${context}: expected '${typeName(expected)}', ` +
                `received '${typeName(actual)}'`
            );
        }
    }
}

type Instruction =
    | { op: "CONST"; value: RuntimeValue }
    | { op: "LD"; name: string }
    | { op: "ST"; name: string }
    | { op: "POP" }
    | { op: "NEG" }
    | { op: "NOT" }
    | { op: "BIT_NOT" }
    | { op: "ADD" }
    | { op: "SUB" }
    | { op: "MUL" }
    | { op: "DIV" }
    | { op: "MOD" }
    | { op: "EQ" }
    | { op: "NEQ" }
    | { op: "LT" }
    | { op: "GT" }
    | { op: "LTE" }
    | { op: "GTE" }
    | { op: "AND" }
    | { op: "OR" }
    | { op: "XOR" }
    | { op: "SHL" }
    | { op: "SHR" }
    | { op: "JUMP"; target: number }
    | { op: "JUMP_IF_FALSE"; target: number }
    | { op: "CALL"; name: string; argc: number }
    | { op: "RETURN" }
    | { op: "MAKE_RANGE"; inclusive: boolean }
    | { op: "ITER_INIT" }
    | { op: "ITER_NEXT"; variable: string; target: number }
    | { op: "HALT" };

interface CompiledFunction {
    name: string;
    params: string[];
    code: Instruction[];
}

interface BytecodeProgram {
    functions: Map<string, CompiledFunction>;
    entry: Instruction[];
}

class BytecodeLowerer {
    private functions = new Map<string, CompiledFunction>();
    private code: Instruction[] = [];

    lower(program: Program): BytecodeProgram {
        for (const declaration of program.declarations) {
            if (declaration.kind !== "function") continue;

            this.code = [];

            this.compileBlock(declaration.body);
            this.emit({ op: "CONST", value: null });
            this.emit({ op: "RETURN" });

            this.functions.set(declaration.name, {
                name: declaration.name,
                params: declaration.params.map(p => p.name),
                code: this.code
            });
        }
        this.code = [];
        if (program.main)
            this.compileBlock(program.main.body);

        this.emit({ op: "HALT" });

        return {
            functions: this.functions,
            entry: this.code
        };
    }

    private emit(instruction: Instruction): number {
        this.code.push(instruction);
        return this.code.length - 1;
    }

    private patch(index: number, target: number): void {
        const instruction = this.code[index];

        if (
            instruction.op !== "JUMP" &&
            instruction.op !== "JUMP_IF_FALSE" &&
            instruction.op !== "ITER_NEXT"
        ) {
            throw new Error("Invalid jump patch");
        }

        instruction.target = target;
    }

    private compileBlock(block: Block): void {
        for (const statement of block.statements)
            this.compileStatement(statement);
    }

    private compileStatement(statement: Statement): void {
        switch (statement.kind) {
            case "var":
                this.compileExpression(statement.value);
                this.emit({
                    op: "ST",
                    name: statement.name
                });
                return;

            case "return":
                if (statement.value)
                    this.compileExpression(statement.value);
                else
                    this.emit({ op: "CONST", value: null });

                this.emit({ op: "RETURN" });
                return;

            case "expr":
                this.compileExpression(statement.expr);
                this.emit({ op: "POP" });
                return;

            case "while": {
                const loopStart = this.code.length;

                this.compileExpression(statement.condition);

                const exitJump = this.emit({
                    op: "JUMP_IF_FALSE",
                    target: -1
                });

                this.compileBlock(statement.body);

                this.emit({
                    op: "JUMP",
                    target: loopStart
                });

                this.patch(exitJump, this.code.length);
                return;
            }

            case "for": {
                this.compileExpression(statement.iterable);
                this.emit({ op: "ITER_INIT" });

                const loopStart = this.code.length;

                const exitJump = this.emit({
                    op: "ITER_NEXT",
                    variable: statement.variable,
                    target: -1
                });

                this.compileBlock(statement.body);

                this.emit({
                    op: "JUMP",
                    target: loopStart
                });

                this.patch(exitJump, this.code.length);
                return;
            }
            case "if": {
                this.compileExpression(statement.condition);

                const elseJump = this.emit({
                    op: "JUMP_IF_FALSE",
                    target: -1
                });

                this.compileBlock(statement.thenBlock);

                const endJump = this.emit({
                    op: "JUMP",
                    target: -1
                });

                this.patch(elseJump, this.code.length);

                if (statement.elseBlock)
                    this.compileBlock(statement.elseBlock);

                this.patch(endJump, this.code.length);
                return;
            }
        }
    }

    private compileExpression(expression: Expr): void {
        switch (expression.kind) {
            case "literal":
                this.emit({
                    op: "CONST",
                    value: expression.value
                });
                return;

            case "name":
                this.emit({
                    op: "LD",
                    name: expression.name
                });
                return;

            case "unary":
                this.compileExpression(expression.operand);

                switch (expression.op) {
                    case "-": this.emit({ op: "NEG" }); break;
                    case "!": this.emit({ op: "NOT" }); break;
                    case "~": this.emit({ op: "BIT_NOT" }); break;
                }

                return;

            case "binary":
                this.compileExpression(expression.left);
                this.compileExpression(expression.right);

                const operations: Record<string, Instruction["op"]> = {
                    "+": "ADD",
                    "-": "SUB",
                    "*": "MUL",
                    "/": "DIV",
                    "%": "MOD",
                    "==": "EQ",
                    "!=": "NEQ",
                    "<": "LT",
                    ">": "GT",
                    "<=": "LTE",
                    ">=": "GTE",
                    "&&": "AND",
                    "||": "OR",
                    "&": "AND",
                    "|": "OR",
                    "^": "XOR",
                    "<<": "SHL",
                    ">>": "SHR"
                };

                const operation = operations[expression.op];

                if (!operation)
                    throw new Error(
                        `Cannot lower operator '${expression.op}'`
                    );

                this.emit({ op: operation } as Instruction);
                return;

            case "call":
                if (expression.callee.kind !== "name")
                    throw new Error("Unsupported call target");

                for (const argument of expression.args)
                    this.compileExpression(argument);

                this.emit({
                    op: "CALL",
                    name: expression.callee.name,
                    argc: expression.args.length
                });
                return;

            case "range":
                if (expression.start)
                    this.compileExpression(expression.start);
                else
                    this.emit({ op: "CONST", value: 0 });

                if (expression.end)
                    this.compileExpression(expression.end);
                else
                    this.emit({ op: "CONST", value: null });

                this.emit({
                    op: "MAKE_RANGE",
                    inclusive: expression.inclusive
                });
                return;

            case "member":
                throw new Error(
                    "Member access is not yet supported by the VM"
                );

            case "construct":
                throw new Error(
                    "Struct construction is not yet supported by the VM"
                );
        }
    }
}

type RuntimeValue =
    | number
    | string
    | boolean
    | null
    | RuntimeRange;

interface RuntimeRange {
    start: number;
    end: number | null;
    inclusive: boolean;
}

interface CallFrame {
    functionName: string;
    code: Instruction[];
    ip: number;
    locals: Map<string, RuntimeValue>;
}

// ------------------------------------------------------------
// 7. VIRTUAL MACHINE
// ------------------------------------------------------------

class AddarVM {
    private stack: RuntimeValue[] = [];
    private frames: CallFrame[] = [];
    private output: string[] = [];

    constructor(private program: BytecodeProgram) {}

    run(): RuntimeValue | null {
        this.frames.push({
            functionName: "<main>",
            code: this.program.entry,
            ip: 0,
            locals: new Map()
        });

        while (this.frames.length > 0) {
            const frame = this.currentFrame();

            if (frame.ip >= frame.code.length) {
                this.frames.pop();
                continue;
            }

            const instruction = frame.code[frame.ip++];

            this.execute(instruction, frame);
        }

        return this.stack.length > 0
            ? this.pop()
            : null;
    }

    getOutput(): string[] {
        return this.output;
    }

    private currentFrame(): CallFrame {
        const frame = this.frames[this.frames.length - 1];

        if (!frame)
            throw new Error("No active call frame");

        return frame;
    }

    private pop(): RuntimeValue {
        if (this.stack.length === 0)
            throw new Error("Stack underflow");

        return this.stack.pop()!;
    }

    private push(value: RuntimeValue): void {
        this.stack.push(value);
    }

    private execute(
        instruction: Instruction,
        frame: CallFrame
    ): void {
        switch (instruction.op) {
            case "CONST":
                this.push(instruction.value);
                return;

            case "LD": {
                if (!frame.locals.has(instruction.name))
                    throw new Error(
                        `Undefined runtime variable '${instruction.name}'`
                    );

                this.push(frame.locals.get(instruction.name)!);
                return;
            }

            case "ST":
                frame.locals.set(instruction.name, this.pop());
                return;

            case "POP":
                this.pop();
                return;

            case "NEG":
                this.push(-this.number(this.pop()));
                return;

            case "NOT":
                this.push(!this.boolean(this.pop()));
                return;

            case "BIT_NOT":
                this.push(~this.number(this.pop()));
                return;

            case "ADD": this.binary((a, b) => a + b); return;
            case "SUB": this.binary((a, b) => a - b); return;
            case "MUL": this.binary((a, b) => a * b); return;
            case "DIV": {
                const b = this.number(this.pop());
                const a = this.number(this.pop());

                if (b === 0)
                    throw new Error("Division by zero");

                this.push(a / b);
                return;
            }

            case "MOD": {
                const b = this.number(this.pop());
                const a = this.number(this.pop());

                if (b === 0)
                    throw new Error("Modulo by zero");

                this.push(a % b);
                return;
            }

            case "EQ": this.compare((a, b) => a === b); return;
            case "NEQ": this.compare((a, b) => a !== b); return;
            case "LT": this.compare((a, b) => a < b); return;
            case "GT": this.compare((a, b) => a > b); return;
            case "LTE": this.compare((a, b) => a <= b); return;
            case "GTE": this.compare((a, b) => a >= b); return;

            case "AND":
                this.binary((a, b) => Number(a) & Number(b));
                return;

            case "OR":
                this.binary((a, b) => Number(a) | Number(b));
                return;

            case "XOR":
                this.binary((a, b) => Number(a) ^ Number(b));
                return;

            case "SHL":
                this.binary((a, b) => Number(a) << Number(b));
                return;

            case "SHR":
                this.binary((a, b) => Number(a) >> Number(b));
                return;

            case "JUMP":
                frame.ip = instruction.target;
                return;

            case "JUMP_IF_FALSE":
                if (!this.boolean(this.pop()))
                    frame.ip = instruction.target;
                return;

            case "MAKE_RANGE": {
                const end = this.pop();
                const start = this.pop();

                this.push({
                    start: this.number(start),
                    end: end === null ? null : this.number(end),
                    inclusive: instruction.inclusive
                });

                return;
            }

            case "ITER_INIT": {
                const iterable = this.pop();

                if (
                    typeof iterable !== "object" ||
                    iterable === null ||
                    !("start" in iterable)
                ) {
                    throw new Error("Invalid iterable");
                }

                this.push(iterable);
                this.push(iterable.start);
                return;
            }

            case "ITER_NEXT": {
                const current = this.pop();
                const range = this.pop();

                if (
                    typeof range !== "object" ||
                    range === null ||
                    !("start" in range)
                ) {
                    throw new Error("Invalid iterator state");
                }

                const value = this.number(current);

                const finished = range.end !== null &&
                    (range.inclusive
                        ? value > range.end
                        : value >= range.end);

                if (finished) {
                    frame.ip = instruction.target;
                    return;
                }

                frame.locals.set(instruction.variable, value);

                this.push(range);
                this.push(value + 1);
                return;
            }

            case "CALL":
                this.call(instruction.name, instruction.argc);
                return;

            case "RETURN": {
                const result = this.pop();

                this.frames.pop();

                if (this.frames.length > 0)
                    this.push(result);

                return;
            }

            case "HALT":
                this.frames = [];
                return;
        }
    }

    private call(name: string, argc: number): void {
        const args_: RuntimeValue[] = [];

        for (let i = 0; i < argc; i++)
            args_.unshift(this.pop());

        if (name === "kteb") {
            this.output.push(
                args_.map(value => String(value)).join(" ")
            );
            this.push(null);
            return;
        }

        const fn = this.program.functions.get(name);

        if (!fn)
            throw new Error(`Unknown function '${name}'`);

        if (args_.length !== fn.params.length)
            throw new Error(`Invalid argument count for '${name}'`);

        const locals = new Map<string, RuntimeValue>();

        for (let i = 0; i < fn.params.length; i++)
            locals.set(fn.params[i], args_[i]);

        this.frames.push({
            functionName: name,
            code: fn.code,
            ip: 0,
            locals
        });
    }

    private number(value: RuntimeValue): number {
        if (typeof value !== "number")
            throw new Error(`Expected ra9m, received ${typeof value}`);

        return value;
    }

    private boolean(value: RuntimeValue): boolean {
        if (typeof value !== "boolean")
            throw new Error(`Expected wach, received ${typeof value}`);

        return value;
    }

    private binary(
        operation: (a: number, b: number) => number
    ): void {
        const b = this.number(this.pop());
        const a = this.number(this.pop());

        this.push(operation(a, b));
    }

    private compare(
        operation: (a: RuntimeValue, b: RuntimeValue) => boolean
    ): void {
        const b = this.number(this.pop());
        const a = this.number(this.pop());

        this.push(operation(a, b));
    }
}

interface CompilationResult {
    program: BytecodeProgram;
    checker: TypeChecker;
}

export function compile(source: string): CompilationResult {
    const ast = parse(source);

    const checker = new TypeChecker();
    checker.check(ast);

    const lowerer = new BytecodeLowerer();
    const bytecode = lowerer.lower(ast);

    return {
        program: bytecode,
        checker
    };
}

export function dumpBytecode(program: BytecodeProgram): string {
    return JSON.stringify({
        functions: Object.fromEntries(program.functions),
        entry: program.entry
    }, null, 2);
}

export function execute(source: string): string[] {
    const compiled = compile(source);

    const vm = new AddarVM(compiled.program);
    vm.run();

    return vm.getOutput();
}