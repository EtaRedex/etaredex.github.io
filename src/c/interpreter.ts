/*
 * Borwser demo interpreter.
 *
 * Supported subset:
 *   dar "module";
 *   terz Name { field: Type; ... drja { field = expression; } }
 *   dor name(a: Type) -> Type { ... }
 *   lmra7 { ... }
 *   dir name: Type = expression;
 *   rje3 expression;
 *   literals, names, field access, structure construction, calls,
 *   + - * /, and salon.kteb(...).
 *
 * This is a small tree-walk interpreter for the current example, not a
 * complete implementation or a normative definition of Addar.
 * AI assistance is used in this part.
 */

export type TokenType = "identifier" | "number" | "string" | "symbol" | "eof";
export interface Token {
  type: TokenType;
  value: string | number;
  line: number;
  column: number;
}

export class AddarError extends Error {
  constructor(message: string, token?: Token) {
    super(token ? `${message} (line ${token.line}, column ${token.column})` : message);
    this.name = "AddarError";
  }
}

export type Expr =
  | { kind: "literal"; value: string | number }
  | { kind: "name"; name: string }
  | { kind: "member"; object: Expr; name: string }
  | { kind: "construct"; name: string; values: Expr[] }
  | { kind: "call"; callee: Expr; args: Expr[] }
  | { kind: "binary"; op: string; left: Expr; right: Expr };

export type Statement =
  | { kind: "var"; name: string; type: string; value: Expr }
  | { kind: "return"; value: Expr }
  | { kind: "expr"; expr: Expr };

export interface Field { name: string; type: string }
export interface StructDecl {
  kind: "struct"; name: string; fields: Field[]; defaults: Record<string, Expr>;
}
export interface FunctionDecl {
  kind: "function"; name: string; params: Field[]; returnType: string; body: Statement[];
}
export interface Program {
  kind: "program";
  declarations: Array<StructDecl | FunctionDecl | { kind: "main"; body: Statement[] } | { kind: "module"; name: string }>;
}

export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0, line = 1, column = 1;
  const push = (type: TokenType, value: string | number, l: number, c: number) =>
    tokens.push({ type, value, line: l, column: c });

  while (i < source.length) {
    const c = source[i], startLine = line, startColumn = column;
    if (c === " " || c === "\t" || c === "\r") { i++; column++; continue; }
    if (c === "\n") { i++; line++; column = 1; continue; }
    if (c === "/" && source[i + 1] === "/") {
      while (i < source.length && source[i] !== "\n") { i++; column++; }
      continue;
    }
    if (c === '"') {
      i++; column++;
      let value = "";
      while (i < source.length && source[i] !== '"') {
        if (source[i] === "\n") throw new AddarError("Unterminated string literal", { type: "eof", value: "", line: startLine, column: startColumn });
        if (source[i] === "\\") {
          i++; column++;
          const e = source[i];
          const escapes: Record<string, string> = { n: "\n", t: "\t", r: "\r", '"': '"', "\\": "\\" };
          if (!(e in escapes)) throw new AddarError(`Unknown escape sequence \\${e}`);
          value += escapes[e]; i++; column++;
        } else { value += source[i++]; column++; }
      }
      if (source[i] !== '"') throw new AddarError("Unterminated string literal");
      i++; column++; push("string", value, startLine, startColumn); continue;
    }
    if (/[0-9]/.test(c)) {
      let value = "";
      while (/[0-9]/.test(source[i] ?? "")) { value += source[i++]; column++; }
      if (source[i] === "." && /[0-9]/.test(source[i + 1] ?? "")) {
        value += source[i++]; column++;
        while (/[0-9]/.test(source[i] ?? "")) { value += source[i++]; column++; }
      }
      push("number", Number(value), startLine, startColumn); continue;
    }
    if (c === '-') {
      // negative numbers
      if (/[0-9]/.test(source[i + 1] ?? "")) {
        i++; column++;
        let value = "";
        while (/[0-9]/.test(source[i] ?? "")) { value += source[i++]; column++; }
        if (source[i] === "." && /[0-9]/.test(source[i + 1] ?? "")) {
          value += source[i++]; column++;
          while (/[0-9]/.test(source[i] ?? "")) { value += source[i++]; column++; }
        }
        push("number", -Number(value), startLine, startColumn); continue;
      }
    }
    if (/[A-Za-z_]/.test(c)) {
      let value = "";
      while (/[A-Za-z0-9_]/.test(source[i] ?? "")) { value += source[i++]; column++; }
      push("identifier", value, startLine, startColumn); continue;
    }
    const two = source.slice(i, i + 2);
    if (two === "->") { push("symbol", two, startLine, startColumn); i += 2; column += 2; continue; }
    if ("{}()[]:;,.=+-*/".includes(c)) { push("symbol", c, startLine, startColumn); i++; column++; continue; }
    throw new AddarError(`Unexpected character '${c}'`);
  }
  tokens.push({ type: "eof", value: "<eof>", line, column });
  return tokens;
}

class Parser {
  private current = 0;
  constructor(private readonly tokens: Token[]) { }
  private peek(): Token { return this.tokens[this.current]; }
  private checkVal(value: string): boolean { return this.peek().value === value; }
  private checkTyp(type: TokenType): boolean { return this.peek().type === type; }
  private advance(): Token { if (!this.checkTyp("eof")) this.current++; return this.tokens[this.current - 1]; }
  private match(...values: string[]): boolean {
    if (values.includes(String(this.peek().value))) { this.advance(); return true; }
    return false;
  }
  private expect(value: string): Token {
    if (this.checkVal(value)) return this.advance();
    throw new AddarError(`Expected '${value}', found '${this.peek().value}'`, this.peek());
  }
  private identifier(): string {
    if (this.checkTyp("identifier")) return String(this.advance().value);
    throw new AddarError("Expected an identifier", this.peek());
  }
  parse(): Program {
    const declarations: Program["declarations"] = [];
    while (!this.checkTyp("eof")) {
      if (this.match("dar")) {
        if (!this.checkTyp("string")) throw new AddarError("Expected module string", this.peek());
        const name = String(this.advance().value); this.expect(";");
        declarations.push({ kind: "module", name });
      } else if (this.match("terz")) declarations.push(this.structDecl());
      else if (this.match("dor")) declarations.push(this.functionDecl());
      else if (this.match("lmra7")) declarations.push({ kind: "main", body: this.block() });
      else throw new AddarError(`Unexpected top-level token '${this.peek().value}'`, this.peek());
    }
    return { kind: "program", declarations };
  }
  private structDecl(): StructDecl {
    const name = this.identifier(); this.expect("{");


    const fields: Field[] = []; const defaults: Record<string, Expr> = {};
    while (!this.checkVal("}") && !this.checkTyp("eof")) {
      if (this.match("drja")) {
        this.expect("{");
        while (!this.checkVal("}") && !this.checkTyp("eof")) {
          const field = this.identifier(); this.expect("="); defaults[field] = this.expression(); this.expect(";");
        }
        this.expect("}");
      } else {
        const field = this.identifier(); this.expect(":"); const type = this.identifier(); this.expect(";");
        fields.push({ name: field, type });
      }
    }
    this.expect("}"); this.match(";");
    return { kind: "struct", name, fields, defaults };
  }
  private functionDecl(): FunctionDecl {
    const name = this.identifier(); this.expect("("); const params: Field[] = [];
    if (!this.checkVal(")")) do {
      const param = this.identifier(); this.expect(":"); const type = this.identifier();
      params.push({ name: param, type });
    } while (this.match(","));
    this.expect(")"); this.expect("->"); const returnType = this.identifier();
    const body = this.block(); this.match(";");
    return { kind: "function", name, params, returnType, body };
  }
  private block(): Statement[] {
    this.expect("{"); const statements: Statement[] = [];
    while (!this.checkVal("}") && !this.checkTyp("eof")) statements.push(this.statement());
    this.expect("}"); return statements;
  }
  private statement(): Statement {
    if (this.match("dir")) {
      const name = this.identifier();
      this.expect(":");
      const type = this.identifier(); this.expect("=");
      const value = this.expression(); this.expect(";");
      return { kind: "var", name, type, value };
    }
    if (this.match("rje3")) {
      const value = this.expression(); this.expect(";");
      return { kind: "return", value };
    }
    const expr = this.expression(); this.expect(";");
    return { kind: "expr", expr };
  }
  private expression(): Expr { return this.additive(); }
  private additive(): Expr {
    let expr = this.multiplicative();
    while (this.match("+", "-")) {
      const op = String(this.tokens[this.current - 1].value);
      expr = { kind: "binary", op, left: expr, right: this.multiplicative() }; 
    }
    return expr;
  }
  private multiplicative(): Expr {
    let expr = this.postfix();
    while (this.match("*", "/")) {
      const op = String(this.tokens[this.current - 1].value);
      expr = { kind: "binary", op, left: expr, right: this.postfix() };
    }
    return expr;
  }
  private postfix(): Expr {
    let expr = this.primary();
    while (true) {
      if (this.match(".")) expr = { kind: "member", object: expr, name: this.identifier() };
      else if (this.match("(")) {
        const args: Expr[] = [];
        if (!this.checkVal(")")) do { args.push(this.expression()); } while (this.match(","));
        this.expect(")"); expr = { kind: "call", callee: expr, args };
      } else break;
    }
    return expr;
  }
  private primary(): Expr {
    if (this.match("(")) { const e = this.expression(); this.expect(")"); return e; }
    if (this.checkTyp("number") || this.checkTyp("string")) {
      const t = this.advance(); return { kind: "literal", value: t.value as string | number };
    }
    if (this.checkTyp("identifier")) {
      const name = this.identifier();
      if (this.match("{")) {
        const values: Expr[] = [];
        if (!this.checkVal("}")) do { values.push(this.expression()); } while (this.match(","));
        this.expect("}"); return { kind: "construct", name, values };
      }
      return { kind: "name", name };
    }
    throw new AddarError(`Expected expression, found '${this.peek().value}'`, this.peek());
  }
}

class Environment {
  private values = new Map<string, unknown>();
  constructor(private readonly parent: Environment | null = null) { }
  define(name: string, value: unknown): void {
    if (this.values.has(name)) throw new AddarError(`'${name}' is already declared in this scope`);
    this.values.set(name, value);
  }
  get(name: string): unknown {
    if (this.values.has(name)) return this.values.get(name);
    if (this.parent) return this.parent.get(name);
    throw new AddarError(`Undefined name '${name}'`);
  }
}
class ReturnSignal { constructor(readonly value: unknown) { } }
type RuntimeStruct = { __type: string;[key: string]: unknown };

export class AddarInterpreter {
  private structs = new Map<string, StructDecl>();
  private functions = new Map<string, FunctionDecl>();
  constructor(private readonly program: Program, private readonly write: (line: string) => void) { }

  run(): void {
    let main: { kind: "main"; body: Statement[] } | undefined;
    for (const declaration of this.program.declarations) {
      if (declaration.kind === "struct") this.structs.set(declaration.name, declaration);
      else if (declaration.kind === "function") this.functions.set(declaration.name, declaration);
      else if (declaration.kind === "main") {
        if (main) throw new AddarError("Only one lmra7 entry section is allowed");
        main = declaration;
      }
    }
    if (!main) throw new AddarError("No lmra7 entry section found");
    this.executeBlock(main.body, new Environment());
  }
  private executeBlock(statements: Statement[], env: Environment): void {
    for (const statement of statements) this.execute(statement, env);
  }
  private execute(statement: Statement, env: Environment): void {
    if (statement.kind === "var") {
      const value = this.evaluate(statement.value, env);
      this.assertType(statement.type, value, statement.name);
      env.define(statement.name, value); return;
    }
    if (statement.kind === "return") throw new ReturnSignal(this.evaluate(statement.value, env));
    this.evaluate(statement.expr, env);
  }
  private assertType(type: string, value: unknown, name: string): void {
    if (type === "ra9m" && (typeof value !== "number" || !Number.isFinite(value)))
      throw new AddarError(`Type mismatch: '${name}' expects ra9m`);
    if (type === "ktba" && typeof value !== "string")
      throw new AddarError(`Type mismatch: '${name}' expects ktba`);
    if (this.structs.has(type) && (!value || typeof value !== "object" || (value as RuntimeStruct).__type !== type))
      throw new AddarError(`Type mismatch: '${name}' expects ${type}`);
  }
  private evaluate(expr: Expr, env: Environment): unknown {
    switch (expr.kind) {
      case "literal": return expr.value;
      case "name": return env.get(expr.name);
      case "member": {
        if (expr.object.kind === "name" && expr.object.name === "salon") return { __builtin: "salon", member: expr.name };
        const object = this.evaluate(expr.object, env) as Record<string, unknown> | null;
        if (!object || !(expr.name in object)) throw new AddarError(`Value has no field '${expr.name}'`);
        return object[expr.name];
      }
      case "construct": return this.construct(expr, env);
      case "call": return this.call(expr, env);
      case "binary": {
        const left = this.evaluate(expr.left, env), right = this.evaluate(expr.right, env);
        if (typeof left === "string" || typeof right === "string") {
          if (expr.op === "+" && typeof left === "string" && typeof right === "string") return left + right;
          throw new AddarError(`Operator '${expr.op}' requires compatible operands`);
        }
        if (typeof left !== "number" || typeof right !== "number") throw new AddarError(`Operator '${expr.op}' requires ra9m operands`);
        if (expr.op === "/" && right === 0) throw new AddarError("Division by zero");
        return expr.op === "+" ? left + right : expr.op === "-" ? left - right : expr.op === "*" ? left * right : left / right;
      }
    }
  }
  private construct(expr: Extract<Expr, { kind: "construct" }>, env: Environment): RuntimeStruct {
    const definition = this.structs.get(expr.name);
    if (!definition) throw new AddarError(`Unknown structure '${expr.name}'`);
    if (expr.values.length > definition.fields.length)
      throw new AddarError(`${expr.name} accepts checkVal most ${definition.fields.length} positional field values, received ${expr.values.length}`);
    const result: RuntimeStruct = { __type: expr.name };
    definition.fields.forEach((field, index) => {
      let value: unknown;
      if (index < expr.values.length) value = this.evaluate(expr.values[index], env);
      else if (field.name in definition.defaults) value = this.evaluate(definition.defaults[field.name], env);
      else throw new AddarError(`Missing value for field '${field.name}' in ${expr.name}`);
      this.assertType(field.type, value, `${expr.name}.${field.name}`);
      result[field.name] = value;
    });
    return result;
  }
  private call(expr: Extract<Expr, { kind: "call" }>, env: Environment): unknown {
    if (expr.callee.kind === "member" && expr.callee.object.kind === "name" &&
      expr.callee.object.name === "salon" && expr.callee.name === "kteb") {
      this.write(expr.args.map(arg => this.stringify(this.evaluate(arg, env))).join(" "));
      return null;
    }
    if (expr.callee.kind !== "name") throw new AddarError("Only named functions and salon.kteb are callable");
    const fn = this.functions.get(expr.callee.name);
    if (!fn) throw new AddarError(`Unknown function '${expr.callee.name}'`);
    if (expr.args.length !== fn.params.length) throw new AddarError(`${fn.name} expects ${fn.params.length} arguments`);
    const local = new Environment();
    fn.params.forEach((parameter, index) => {
      const value = this.evaluate(expr.args[index], env);
      this.assertType(parameter.type, value, parameter.name);
      local.define(parameter.name, value);
    });
    try { this.executeBlock(fn.body, local); }
    catch (signal) {
      if (signal instanceof ReturnSignal) {
        this.assertType(fn.returnType, signal.value, `${fn.name} return value`);
        return signal.value;
      }
      throw signal;
    }
    throw new AddarError(`Function '${fn.name}' completed without returning a value`);
  }
  private stringify(value: unknown): string {
    if (value && typeof value === "object" && "__type" in value) {
      const object = value as RuntimeStruct, definition = this.structs.get(object.__type);
      return `${object.__type} { ${definition?.fields.map(f => `${f.name}: ${this.stringify(object[f.name])}`).join(", ") ?? ""} }`;
    }
    return String(value);
  }
  public dumpDebugInfo(): void {
    // to check later

  }
  public dumpTokens(): Array<string> {
    return this.program.declarations.map(d => JSON.stringify(d, null, 2));
  }
  public dumpAst(): Array<string> {
    return this.program.declarations.map(d => JSON.stringify(d, null, 2));
  }
}

export function runAddar(source: string): string[] {
  const program = new Parser(tokenize(source)).parse();
  const output: string[] = [];
  new AddarInterpreter(program, (line) => output.push(line)).run();
  return output;
}

export function dumpTokens(source: string): string {
  const tokens = tokenize(source);
  return tokens.map((token) => `${token.type}: ${token.value}`).join("\n");
}

export function dumpAst(source: string): string {
  const p = new Parser(tokenize(source));
  const ast = p.parse();
  return JSON.stringify(ast, null, 2);
}