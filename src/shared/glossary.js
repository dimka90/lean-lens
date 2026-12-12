/* ==========================================================================
   Lean 4 Lens — Offline Lean 4 & Functional Programming Glossary
   Tailored with Rust, Go, and TypeScript analogies for instant 0ms lookup.
   ========================================================================== */
(function (root) {
  'use strict';

  const ENTRIES = [
    {
      term: 'def',
      aliases: ['definition', 'definitions'],
      category: 'Lean 4',
      summary: 'Defines a named value or function. Everything defined with `def` is immutable and pure by default.',
      analogy: 'Like `fn` / `let` in Rust, `func` in Go, or `const` in TypeScript — immutable by default, with no `return` keyword needed.',
      example: 'def add (a b : Nat) : Nat :=\n  a + b'
    },
    {
      term: 'Nat',
      aliases: ['natural number', 'natural numbers', 'nat'],
      category: 'Lean 4',
      summary: 'Arbitrary-precision non-negative whole numbers (0, 1, 2, ...). Subtraction clamps at 0 instead of going negative (e.g. `(3 : Nat) - 5 = 0`).',
      analogy: 'Like Rust `usize`/`u64` with `.saturating_sub(...)` or Go `uint`, except arbitrary precision (never overflows) and subtraction saturates at 0.',
      example: '#eval (1 - 2 : Nat)  -- 0\n#eval (5 : Nat) + 3  -- 8'
    },
    {
      term: 'Int',
      aliases: ['integer', 'integers', 'int'],
      category: 'Lean 4',
      summary: 'Arbitrary-precision signed integers (..., -2, -1, 0, 1, 2, ...). Use an explicit `: Int` annotation when you want negative results.',
      analogy: 'Like Rust `i64` / Go `int`, except arbitrary precision (never overflows).',
      example: '#eval (1 - 2 : Int)  -- -1'
    },
    {
      term: 'Bool',
      aliases: ['boolean', 'booleans', 'bool', 'true', 'false'],
      category: 'Lean 4',
      summary: 'A built-in inductive type with two constructors: `Bool.false` and `Bool.true` (re-exported as `false` and `true`). Represents runtime truth values.',
      analogy: 'Identical to `bool` in Rust/Go and `boolean` in TypeScript. Distinct from `Prop` (compile-time logical propositions).',
      example: 'inductive Bool where\n  | false : Bool\n  | true  : Bool'
    },
    {
      term: '#eval',
      aliases: ['eval'],
      category: 'Lean 4',
      summary: 'Evaluates an expression immediately inside your editor Infoview and prints the resulting value.',
      analogy: 'Like `fmt.Println(...)` in Go or `console.log(...)` in TypeScript, running live as you type.',
      example: '#eval 2 + 2  -- 4'
    },
    {
      term: '#check',
      aliases: ['check'],
      category: 'Lean 4',
      summary: 'Inspects and prints the type of an expression without running it. Wrapping a function in parentheses (`#check (add)`) shows its full arrow type.',
      analogy: 'Like hovering over a symbol in VS Code for TypeScript or Go to inspect its inferred type.',
      example: '#check (String.append)  -- String → String → String'
    },
    {
      term: 'Currying',
      aliases: ['curried', 'curry', 'partial application', 'arrow type'],
      category: 'FP Concept',
      summary: 'Every multi-argument function in Lean is actually a chain of 1-argument functions (`A → B → C`). Passing fewer arguments returns a new function waiting for the remaining ones.',
      analogy: 'In TS: `(a: number) => (b: number) => a + b`. In Go: `func(a int) func(b int) int`. Calling `add 10` returns a `Nat → Nat` function.',
      example: 'def add (a b : Nat) : Nat := a + b\n#check add 10  -- Nat → Nat'
    },
    {
      term: 'structure',
      aliases: ['structures', 'struct', 'product type', 'product types'],
      category: 'Lean 4',
      summary: 'A product type that bundles multiple named fields together ("AND"). Every value of a structure holds all its fields at once and has a single constructor (`S.mk` by default).',
      analogy: 'Like a `struct` in Rust/Go or an `interface` in TypeScript. Immutable — `{ s with field := val }` is just like Rust struct update syntax `Point { x: 0.0, ..p }`.',
      example: 'structure Point where\n  x : Float\n  y : Float\n  deriving Repr'
    },
    {
      term: 'Constructor',
      aliases: ['constructors', 'mk', 'Point.mk'],
      category: 'Lean 4',
      summary: 'A passive data wrapper that builds a value of a `structure` or `inductive` type. Unlike Java/JS/Python constructors, Lean constructors NEVER run custom initialization or validation code.',
      analogy: 'Just like a Rust `enum` variant (`Option::Some(5)`) or struct literal (`Point { x: 1.0, y: 2.0 }`) — a pure data container, not a class `constructor()`.',
      example: 'def p : Point := Point.mk 1.0 2.0\n-- Same as: { x := 1.0, y := 2.0 }'
    },
    {
      term: 'Accessor',
      aliases: ['accessors', 'accessor function', 'accessor notation', 'dot notation', 'projection'],
      category: 'Lean 4',
      summary: 'For every struct field, Lean generates a getter function `TypeName.field`. More generally, `target.fn arg` rewrites to `TypeOfTarget.fn` with `target` inserted into the first parameter matching its type.',
      analogy: 'Like Go receiver methods (`func (p Point) Volume() float64` called as `p.Volume()`), except ANY function named `Point.foo` automatically works with `p.foo`!',
      example: 'def Point.scale (k : Float) (p : Point) : Point :=\n  { x := k * p.x, y := k * p.y }\n-- `p.scale 2.0` becomes `Point.scale 2.0 p`'
    },
    {
      term: 'Namespace',
      aliases: ['namespaces', 'open', 're-export', 're-exported'],
      category: 'Lean 4',
      summary: 'A named scope prefix (like `String.append` or `Nat.succ`) that prevents name collisions. Structures and inductives automatically place their constructors and accessors in a namespace matching the type name.',
      analogy: 'Like a Go package qualifier (`strings.Join`, `math.Floor`) or TypeScript `namespace`. `open Nat` imports names without needing the `Nat.` prefix.',
      example: 'namespace Wallet\n  def fee := 10\nend Wallet\n#eval Wallet.fee'
    },
    {
      term: 'deriving Repr',
      aliases: ['Repr', 'deriving'],
      category: 'Lean 4',
      summary: 'Automatically generates a `Repr` type-class instance so Lean knows how to format and print values of your custom type in `#eval`.',
      analogy: 'Exact equivalent of `#[derive(Debug)]` in Rust, or implementing `fmt.Stringer` (`String() string`) in Go automatically.',
      example: 'structure User where\n  name : String\n  deriving Repr'
    },
    {
      term: 'inductive',
      aliases: ['inductive datatype', 'inductive datatypes', 'inductive type', 'inductive types', 'sum type', 'sum types', 'algebraic data type', 'adt'],
      category: 'Lean 4',
      summary: 'A type defined by listing one or more mutually exclusive constructors (`|`), which may refer back to the type itself (recursion). Combines "OR" choices (sum types) with recursive shapes.',
      analogy: 'Like a TypeScript discriminated union (`type T = A | B`), Rust `enum`, or a sealed interface in Go — except all constructors belong to ONE single type.',
      example: 'inductive Role where\n  | owner\n  | editor\n  | viewer'
    },
    {
      term: 'Recursive Datatype',
      aliases: ['recursive', 'recursive type', 'recursive types', 'recursion'],
      category: 'Type Theory',
      summary: 'A type whose constructor takes another value of the same type being defined — such as `Nat` (`succ (n : Nat)`), `List` (head + tail list), or trees/expressions.',
      analogy: 'Like a Go `struct Node { Val int; Next *Node }` or recursive TS type `type Tree = { left?: Tree; right?: Tree }`, without needing pointers or `null`.',
      example: 'inductive Nat where\n  | zero : Nat\n  | succ (n : Nat) : Nat'
    },
    {
      term: 'Nat.succ',
      aliases: ['succ', 'successor', 'Nat.zero'],
      category: 'Lean 4',
      summary: '`Nat.zero` is `0`, and `Nat.succ n` means "one greater than `n`" (`n + 1`). Every natural number is conceptually `Nat.zero` wrapped in `Nat.succ` calls (optimized to fast machine ints/bigints at runtime).',
      analogy: 'Think of Peano counting: `3` is conceptually `succ(succ(succ(zero)))`, which lets `match` peel off `+1` cleanly.',
      example: '#eval Nat.succ (Nat.succ Nat.zero)  -- 2'
    },
    {
      term: 'Pattern Matching',
      aliases: ['match', 'pattern match', 'destructuring', 'patterns'],
      category: 'Lean 4',
      summary: 'Inspects which constructor built a value AND unpacks its inner data into local variables in one step. Lean requires matches to be exhaustive (every constructor handled).',
      analogy: 'Like Go type switch (`switch v := x.(type)`) + struct field unpacking combined, with compile-time exhaustiveness checking like Rust `match`.',
      example: 'def pred (n : Nat) : Nat :=\n  match n with\n  | Nat.zero => 0\n  | Nat.succ k => k'
    },
    {
      term: 'Exhaustiveness',
      aliases: ['exhaustive', 'missing cases'],
      category: 'Type Theory',
      summary: 'Lean verifies at compile time that a `match` expression handles every possible constructor of an inductive type. Missing a case is a compile error.',
      analogy: 'Like TypeScript `never` exhaustiveness checks in a `switch`, except enforced automatically by the compiler everywhere.',
      example: '-- Forgetting `| Nat.zero => ...` causes a compile error!'
    },
    {
      term: 'Termination',
      aliases: ['structural recursion', 'total', 'totality', 'partial'],
      category: 'Type Theory',
      summary: 'Lean requires recursive functions to terminate on all inputs (usually via structural recursion on a strictly smaller sub-value like `k` inside `Nat.succ k`), preserving logical soundness.',
      analogy: 'Unlike Go/TS where `for {}` compiles fine, Lean proves your recursion cannot loop forever (unless explicitly marked `partial`).',
      example: 'def countdown : Nat → Nat\n  | 0 => 0\n  | n + 1 => countdown n'
    },
    {
      term: 'Polymorphism',
      aliases: ['polymorphic', 'generic', 'generics', 'type parameter'],
      category: 'FP Concept',
      summary: 'Writing types or functions that work for ANY type `α` (passed as a type parameter), without duplicating code for `Nat`, `String`, etc.',
      analogy: 'Exact equivalent of Generics in Go (`func First[T any](xs []T)`) and TypeScript (`function first<T>(xs: T[])`).',
      example: 'structure PPoint (α : Type) where\n  x : α\n  y : α'
    },
    {
      term: 'Implicit Argument',
      aliases: ['implicit', 'implicit arguments', 'curly braces'],
      category: 'Lean 4',
      summary: 'Parameters written in curly braces `{α : Type}` that Lean infers automatically from the other arguments, so callers do not have to pass them manually.',
      analogy: 'Like TypeScript or Go inferring type parameter `T` when you call `identity("hi")` instead of `identity[string]("hi")`.',
      example: 'def id {α : Type} (x : α) : α := x\n#eval id "hello"  -- α inferred as String'
    },
    {
      term: 'Option',
      aliases: ['some', 'none', 'Option.some', 'Option.none'],
      category: 'Lean 4',
      summary: 'An inductive type representing an optional value: either `Option.some val` (present) or `Option.none` (absent). Replaces `null`/`nil` safely.',
      analogy: 'Like `T | undefined` in TypeScript, `(T, bool)` in Go, or `Option<T>` in Rust — impossible to forget checking `none`!',
      example: 'def head? {α : Type} : List α → Option α\n  | [] => none\n  | x :: _ => some x'
    },
    {
      term: 'Except',
      aliases: ['Except.ok', 'Except.error', 'Result'],
      category: 'Lean 4',
      summary: 'An inductive type `Except ε α` representing a computation that either succeeds (`Except.ok val`) or fails with a typed error (`Except.error err`).',
      analogy: 'Like Go `(val, err)` return values or Rust `Result<T, E>`, enforced by the type system so errors cannot be silently ignored.',
      example: 'def divSafe (a b : Nat) : Except String Nat :=\n  if b == 0 then .error "div by zero" else .ok (a / b)'
    },
    {
      term: 'List',
      aliases: ['lists', 'List.nil', 'List.cons', 'cons'],
      category: 'Lean 4',
      summary: 'An immutable singly-linked list defined inductively with `[]` (`nil`, empty) and `head :: tail` (`cons`, prepend element to a list).',
      analogy: 'Like an immutable linked list. Great for pattern matching and proofs; use `Array` when you want fast O(1) indexed access like a Go slice or JS array.',
      example: 'def nums : List Nat := [1, 2, 3]\n-- Same as: 1 :: 2 :: 3 :: []'
    },
    {
      term: 'Array',
      aliases: ['arrays'],
      category: 'Lean 4',
      summary: 'A dynamic contiguous array (`#[1, 2, 3]`) with O(1) indexing. When an `Array` has a single reference at runtime, Lean mutates it in-place (Perceus functional-but-in-place optimization!).',
      analogy: 'Like a Go slice (`[]int{1, 2, 3}`) or JS `Array`, with functional purity + in-place performance.',
      example: 'def xs : Array Nat := #[10, 20, 30]\n#eval xs[1]!  -- 20'
    },
    {
      term: 'Unit',
      aliases: ['Unit.unit', '()'],
      category: 'Lean 4',
      summary: 'A type with only a single trivial value `()` (`Unit.unit`). Used as the return type for side-effectful `IO` actions that return no meaningful data.',
      analogy: 'Like `void` in TypeScript, `struct{}` in Go, or `()` in Rust.',
      example: 'def main : IO Unit :=\n  IO.println "Hello!"'
    },
    {
      term: 'Type Class',
      aliases: ['type classes', 'typeclass', 'class', 'instance'],
      category: 'Lean 4',
      summary: 'An interface specifying operations (`class`) that different types can implement (`instance`) — e.g. `Add`, `ToString`, `BEq`, `Repr`, `Monad`. Resolved automatically at compile time.',
      analogy: 'Like Go `interface` (e.g. `fmt.Stringer`) or Rust `trait` — except implementations are wired up automatically by the compiler via `[ToString α]` constraints.',
      example: 'class ToString (α : Type) where\n  toString : α → String'
    },
    {
      term: 'IO',
      aliases: ['IO Unit', 'do', 'do notation'],
      category: 'Lean 4',
      summary: '`IO α` describes an action that interacts with the outside world (console, files, network) and produces a value of type `α`. Written imperatively using `do` blocks with `←` to bind results.',
      analogy: 'Think of `do` + `←` like `async` + `await` in TypeScript, sequencing side effects cleanly while keeping pure functions separate.',
      example: 'def main : IO Unit := do\n  let stdin ← IO.getStdin\n  IO.println "Ready!"'
    },
    {
      term: 'Functor',
      aliases: ['functors', 'Functor.map', 'fmap'],
      category: 'FP Concept',
      summary: 'A type class for containers/contexts `f` that support `map` (`<$>`), transforming the inner value(s) without changing the container shape (e.g. `List.map`, `Option.map`).',
      analogy: 'Any type that has a well-behaved `.map(fn)` method, like JS `Array.prototype.map` or `Promise.then`.',
      example: '#eval (· * 2) <$> [1, 2, 3]  -- [2, 4, 6]'
    },
    {
      term: 'Monad',
      aliases: ['monads', 'bind', 'pure'],
      category: 'FP Concept',
      summary: 'A type class for sequencing computations that carry context (`Option` failure, `Except` errors, `IO` effects, `State`) via `bind` (`>>=`) and `pure`. Powers `do` notation!',
      analogy: 'Like `Promise` (`async/await`) in TypeScript or `?` error propagation in Rust — `do` notation desugars directly into `Monad.bind` calls.',
      example: 'def addOpt (a b : Option Nat) : Option Nat := do\n  return (← a) + (← b)'
    },
    {
      term: 'Prop',
      aliases: ['proposition', 'propositions'],
      category: 'Type Theory',
      summary: 'The universe of logical propositions (statements that can be proved true or false, like `2 + 2 = 4` or `∀ n, n + 0 = n`). Proofs have zero runtime overhead (erased during compilation).',
      analogy: 'Unlike `Bool` (a runtime `true`/`false` byte), `Prop` is a compile-time specification checked by the type checker and erased before generating binary code.',
      example: '#check (2 + 2 = 4)  -- Prop'
    },
    {
      term: 'theorem',
      aliases: ['lemma', 'proof', 'proofs'],
      category: 'Proof & Tactics',
      summary: 'Declares a proposition (`Prop`) together with its machine-checked proof. If the proof does not type-check, the file fails to compile.',
      analogy: 'Like a compile-time unit test that proves a property holds for ALL possible inputs (infinitely many), not just sample test cases.',
      example: 'theorem add_zero (n : Nat) : n + 0 = n := by\n  rfl'
    },
    {
      term: 'Tactic',
      aliases: ['tactics', 'by', 'tactic mode'],
      category: 'Proof & Tactics',
      summary: 'Commands written inside a `by ...` block (like `rfl`, `simp`, `omega`, `rw`, `cases`, `induction`) that interactively construct a proof step by step while showing remaining goals in the Infoview.',
      analogy: 'Think of tactics as small proof-building scripts/macros that transform your current goal until `No goals` remain.',
      example: 'theorem ex (a b : Nat) : a + b = b + a := by\n  omega'
    },
    {
      term: 'rfl',
      aliases: ['reflexivity'],
      category: 'Proof & Tactics',
      summary: 'Closes a goal `A = B` when both sides reduce/compute to the exact same expression definitionally.',
      analogy: 'Tells Lean: "evaluate both sides and verify they are identically equal."',
      example: 'theorem two_plus_two : 2 + 2 = 4 := by rfl'
    },
    {
      term: 'simp',
      aliases: ['simplify'],
      category: 'Proof & Tactics',
      summary: 'Simplifies the goal using Lean\'s database of `@[simp]` rewrite lemmas plus any definitions or hypotheses you pass in brackets (`simp [myFunc, h]`).',
      analogy: 'Like an automated algebraic simplifier + function inliner combined.',
      example: 'theorem ex (xs : List Nat) : (xs ++ []).length = xs.length := by\n  simp'
    },
    {
      term: 'omega',
      aliases: ['linear arithmetic'],
      category: 'Proof & Tactics',
      summary: 'Built-in decision procedure that automatically solves linear integer and natural-number arithmetic goals involving `+`, `-`, `*` by constants, `=`, `≠`, `<`, `≤`.',
      analogy: 'An automatic math solver for balance checks, bounds, and index arithmetic — huge for smart contract / systems verification!',
      example: 'theorem no_underflow (bal amt : Nat) (h : amt ≤ bal) :\n    bal - amt + amt = bal := by omega'
    },
    {
      term: 'sorry',
      aliases: ['admit'],
      category: 'Proof & Tactics',
      summary: 'A placeholder that tells Lean "trust me for now" so you can keep compiling while working on another part of a proof or function. Emits a yellow warning.',
      analogy: 'Exact equivalent of `todo!()` in Rust or `panic("not implemented")` in Go.',
      example: 'def wip (n : Nat) : Nat := sorry'
    },
    {
      term: 'Induction',
      aliases: ['mathematical induction', 'induction tactic'],
      category: 'Proof & Tactics',
      summary: 'A proof technique for inductive types: prove the property for base cases (e.g. `0` or `[]`), then prove it for `n + 1` (or `x :: xs`) assuming it holds for `n` (or `xs`).',
      analogy: 'Like proving a recursive function works: if the base case is right and each recursive step preserves the invariant, it holds for every input!',
      example: 'theorem zero_add (n : Nat) : 0 + n = n := by\n  induction n with\n  | zero => rfl\n  | succ k ih => simp [ih]'
    },
    {
      term: 'Dependent Type',
      aliases: ['dependent types', 'subtype', 'Vector', 'Fin'],
      category: 'Type Theory',
      summary: 'A type that depends on a runtime *value* — e.g. `Vector α n` (an array whose exact length `n` is part of its type) or `{ x : Nat // x ≤ balance }`.',
      analogy: 'Imagine TypeScript or Go where the compiler statically prevents out-of-bounds indexing or overdrafts purely through the type signature!',
      example: '-- `Fin n` is a natural number guaranteed to be `< n`!'
    },
    {
      term: 'let',
      aliases: ['let binding', 'where'],
      category: 'Lean 4',
      summary: 'Introduces a local immutable variable inside a function or expression (`let x := ...`). `where` defines local helper functions at the bottom of a definition.',
      analogy: 'Just like `const x = ...` in TypeScript or `x := ...` in Go.',
      example: 'def doublePlusOne (n : Nat) : Nat :=\n  let d := n + n\n  d + 1'
    },
    {
      term: 'fun',
      aliases: ['lambda', 'anonymous function', 'λ'],
      category: 'Lean 4',
      summary: 'Creates an inline anonymous function (`fun x => x + 1`, also written `λ x => x + 1` or shorthand `(· + 1)`).',
      analogy: 'Like `(x) => x + 1` in TypeScript or `func(x int) int { return x + 1 }` in Go.',
      example: '#eval [1, 2, 3].map (fun x => x * 10)  -- [10, 20, 30]'
    },
    {
      term: 'Lake',
      aliases: ['lakefile', 'lakefile.toml'],
      category: 'Tooling',
      summary: 'Lean 4\'s official build system and package manager (`lake new`, `lake build`, `lake exe`).',
      analogy: 'Exact equivalent of `cargo` in Rust, `go mod` / `go build` in Go, or `npm` in Node.js.',
      example: 'lake new my_project\nlake build'
    },
    {
      term: 'Elan',
      aliases: ['lean-toolchain'],
      category: 'Tooling',
      summary: 'Lean\'s toolchain version manager. Automatically reads each project\'s `lean-toolchain` file and runs the matching Lean compiler version.',
      analogy: 'Exact equivalent of `rustup` in Rust or `nvm` in Node.js.',
      example: 'elan show\nelan toolchain list'
    },
    {
      term: 'Verso',
      aliases: ['verso'],
      category: 'Tooling',
      summary: 'Lean 4\'s native documentation & book authoring system used to build `lean-lang.org` books (like *Functional Programming in Lean*) with type-checked code snippets.',
      analogy: 'Like mdBook or Docusaurus, except every code snippet in the book is actually compiled and verified by Lean!',
      example: '-- Powers https://lean-lang.org/functional_programming_in_lean/'
    },
    // ---------------- Lean 4 Syntax Symbols ----------------
    {
      term: '|',
      aliases: ['pipe', 'bar', 'vertical bar'],
      category: 'Symbol',
      summary: 'Separates alternatives ("OR" cases): used in `inductive` definitions to list each constructor, and in `match` expressions to list each pattern branch.',
      analogy: 'Like `|` in TypeScript union types (`A | B`) or `case` branches in a Go/TS `switch` statement.',
      example: 'inductive Role where\n  | owner\n  | editor\n  | viewer'
    },
    {
      term: ':=',
      aliases: ['walrus', 'assign', 'definition operator'],
      category: 'Symbol',
      summary: 'Means **"is defined as"** (or assigns a field value inside a struct literal `{ x := 1.0 }`). Unlike `=`, which is a mathematical equality statement (`Prop`), `:=` binds a value or implementation.',
      analogy: 'Like `:=` in Go (short declaration) or `=` for variable assignment in TypeScript — whereas plain `=` in Lean is mathematical equality (`2 + 2 = 4`).',
      example: 'def fee : Nat := 30\ndef origin : Point := { x := 0.0, y := 0.0 }'
    },
    {
      term: ':',
      aliases: ['colon', 'has type'],
      category: 'Symbol',
      summary: 'Read aloud as **"has type"**. For example, `(n : Nat)` means "`n` has type `Nat`", and `f : A → B` means "`f` has type function from `A` to `B`".',
      analogy: 'Exact same as `: Type` in TypeScript (`n: number`). Math notation writes `x ∈ ℕ`; type theory writes `x : Nat`.',
      example: 'def double (x : Nat) : Nat := x + x'
    },
    {
      term: '→',
      aliases: ['->', 'arrow', 'function arrow'],
      category: 'Symbol',
      summary: 'The **function type arrow** ("takes ... and returns ..."). `A → B` is the type of functions taking an `A` and returning a `B`. Type `\\to` + Space in VS Code.',
      analogy: 'Like `=>` in a TypeScript function type `(a: A) => B`, or `func(A) B` in Go. In math: `f : A → B`.',
      example: '#check (Nat.succ)  -- Nat → Nat'
    },
    {
      term: '=>',
      aliases: ['fat arrow', 'mapsto'],
      category: 'Symbol',
      summary: 'Separates a pattern (or anonymous function parameter) on the left from the result expression on the right. Used in `match` branches and `fun x => ...`.',
      analogy: 'Like `=>` in TypeScript arrow functions (`x => x + 1`) or Rust `match` arms (`Some(x) => x`).',
      example: 'match n with\n| 0 => true\n| _ => false'
    },
    {
      term: '∀',
      aliases: ['forall', 'for all'],
      category: 'Symbol',
      summary: 'The **universal quantifier**: read as **"for every"** or **"for all"**. For example, `∀ n : Nat, n + 0 = n` claims that `n + 0 = n` holds for every natural number `n`. Type `\\forall` + Space in VS Code.',
      analogy: 'Like a property test that holds for 100% of possible inputs, checked mathematically at compile time.',
      example: 'theorem id_add : ∀ n : Nat, n + 0 = n := by\n  intro n; rfl'
    },
    {
      term: '∃',
      aliases: ['exists', 'there exists'],
      category: 'Symbol',
      summary: 'The **existential quantifier**: read as **"there exists"** at least one value satisfying a property. Type `\\exists` + Space in VS Code.',
      analogy: 'To prove `∃ x, P x`, you provide a concrete witness value `x` plus a proof that `P x` is true (like returning a struct `{ value, proof }`).',
      example: 'theorem even_exists : ∃ n : Nat, n + n = 10 :=\n  ⟨5, rfl⟩'
    },
    {
      term: '≤',
      aliases: ['<=', 'less than or equal'],
      category: 'Symbol',
      summary: 'Less than or equal to (a `Prop` relation). You can write either `<=` in ASCII or `≤` (`\\le` + Space in VS Code).',
      analogy: 'Like `<=` in Rust/Go/TS, except in Lean `a ≤ b` is a logical proposition (`Prop`) that can be proved or decided in an `if`.',
      example: 'theorem ex (a b : Nat) : a ≤ a + b := by omega'
    },
    {
      term: '≠',
      aliases: ['!=', 'not equal'],
      category: 'Symbol',
      summary: 'Logical inequality (`Not (a = b)`). Type `\\ne` + Space in VS Code. Distinct from `!=` which returns a runtime `Bool`.',
      analogy: 'In Lean, `a ≠ b` is a provable proposition (`Prop`), while `a != b` computes a runtime `Bool`.',
      example: 'theorem one_ne_zero : 1 ≠ 0 := by omega'
    },
    {
      term: '::',
      aliases: ['cons operator', 'double colon'],
      category: 'Symbol',
      summary: 'Two uses in Lean: (1) Prepends one element onto the front of a `List` (`1 :: [2, 3]` = `[1, 2, 3]`), and (2) Overrides a structure\'s default constructor name (`structure Point where point :: ...`).',
      analogy: 'For lists, like `[1, ...rest]` in TypeScript or `append([]int{1}, rest...)` in Go (in O(1) time!).',
      example: '#eval 1 :: [2, 3]  -- [1, 2, 3]'
    },
    {
      term: '++',
      aliases: ['append operator'],
      category: 'Symbol',
      summary: 'Concatenates two `String`s, `List`s, or `Array`s (uses the `Append` type class).',
      analogy: 'Like `+` for strings or `.concat()` / `[...a, ...b]` for arrays in TypeScript.',
      example: '#eval "Hello, " ++ "Lean!"\n#eval [1, 2] ++ [3, 4]  -- [1, 2, 3, 4]'
    },
    {
      term: '←',
      aliases: ['<-', 'left arrow', 'bind arrow'],
      category: 'Symbol',
      summary: 'Inside a `do` block, `let x ← action` runs an `IO` / `Option` / `Monad` action and unwraps its result into `x`. In `rw [← h]`, reverses a rewrite direction (right-to-left). Type `\\<-` + Space.',
      analogy: 'Inside `do`, works just like `const x = await action()` in TypeScript or `x, err := action()` with automatic error propagation in Go!',
      example: 'def greet : IO Unit := do\n  let name ← (← IO.getStdin).getLine\n  IO.println s!"Hi {name}"'
    },
    {
      term: '·',
      aliases: ['cdot', 'centered dot', 'section dot'],
      category: 'Symbol',
      summary: 'Placeholder for an anonymous function argument: `(· + 1)` is shorthand for `(fun x => x + 1)`. Type `\\.` + Space in VS Code.',
      analogy: 'Ultra-short lambda like `x => x + 1` in TypeScript without naming `x`.',
      example: '#eval [1, 2, 3].map (· * 10)  -- [10, 20, 30]'
    },
    {
      term: '⟨ ⟩',
      aliases: ['⟨', '⟩', '< >', 'anonymous constructor'],
      category: 'Symbol',
      summary: 'Anonymous constructor brackets (`\\<` and `\\>` in VS Code): builds a struct, tuple, or existential proof when Lean already knows the expected type.',
      analogy: 'Like a positional struct literal `Point{1.0, 2.0}` in Go without repeating the type name.',
      example: 'def p : Point := ⟨1.5, 2.5⟩'
    }
  ];

  // Exact raw symbol table (checked BEFORE stripping punctuation!)
  const RAW_SYMBOL_INDEX = new Map();
  for (const entry of ENTRIES) {
    if (entry.category === 'Symbol') {
      RAW_SYMBOL_INDEX.set(entry.term.trim(), entry);
      if (Array.isArray(entry.aliases)) {
        for (const a of entry.aliases) {
          RAW_SYMBOL_INDEX.set(a.trim(), entry);
        }
      }
    }
  }

  function normalize(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[`'".,;:!?()[\]{}]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Build fast lookup map from normalized term + aliases
  const INDEX = new Map();
  const MULTI_WORD_ENTRIES = [];
  for (const entry of ENTRIES) {
    const nt = normalize(entry.term);
    if (nt) INDEX.set(nt, entry);
    if (Array.isArray(entry.aliases)) {
      for (const alias of entry.aliases) {
        const na = normalize(alias);
        if (na) INDEX.set(na, entry);
      }
    }
  }
  for (const [key, entry] of INDEX.entries()) {
    if (key.includes(' ')) {
      MULTI_WORD_ENTRIES.push([key, entry]);
    }
  }

  function lookup(rawText) {
    const rawTrimmed = String(rawText || '').trim();
    if (!rawTrimmed || rawTrimmed.length > 60) return null;

    // 0. Exact Lean symbol match (e.g. `|`, `:=`, `:`, `→`, `=>`, `∀`, `≤`, `::`)
    if (RAW_SYMBOL_INDEX.has(rawTrimmed)) {
      return RAW_SYMBOL_INDEX.get(rawTrimmed);
    }

    const q = normalize(rawTrimmed);
    if (!q) return null;

    // 1. Exact match
    if (INDEX.has(q)) return INDEX.get(q);

    // 2. Strip simple English plural suffix ('s' or 'es')
    if (q.endsWith('s') && q.length > 3 && INDEX.has(q.slice(0, -1))) {
      return INDEX.get(q.slice(0, -1));
    }
    if (q.endsWith('es') && q.length > 4 && INDEX.has(q.slice(0, -2))) {
      return INDEX.get(q.slice(0, -2));
    }

    // 3. Check if a multi-word selection starts with or contains an exact glossary phrase
    const words = q.split(' ');
    if (words.length <= 4) {
      for (let i = 0; i < MULTI_WORD_ENTRIES.length; i++) {
        if (q.includes(MULTI_WORD_ENTRIES[i][0])) {
          return MULTI_WORD_ENTRIES[i][1];
        }
      }
      // Single-word fallback on first or last token (e.g. "Nat.zero" or "Bool.true")
      for (const w of words) {
        if (INDEX.has(w)) return INDEX.get(w);
        if (w.includes('.')) {
          const parts = w.split('.');
          for (const p of parts) {
            if (p.length >= 2 && INDEX.has(p)) return INDEX.get(p);
          }
        }
      }
    }

    return null;
  }

  const api = { ENTRIES, lookup, normalize };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.LSB_GLOSSARY = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
