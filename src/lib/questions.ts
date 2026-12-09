export const CATEGORIES = [
  'Operators',
  'Functions',
  'Arrays',
  'Scope',
  'Async',
  'Types',
] as const

export type Category = (typeof CATEGORIES)[number]

export interface Question {
  id: string
  category: Category
  prompt: string
  /** Optional JavaScript snippet shown with syntax highlighting. */
  code?: string
  choices: readonly string[]
  /** Index into `choices` of the correct answer. */
  answer: number
  explanation: string
}

export const QUESTIONS: readonly Question[] = [
  // Operators
  {
    id: 'op-strict-inequality',
    category: 'Operators',
    prompt: 'Which operator compares strict inequality?',
    choices: ['!', '!=', '!==', '!==='],
    answer: 2,
    explanation:
      '`!==` is strict inequality: it never coerces types. `!=` is the loose version, and `!===` is not valid JavaScript.',
  },
  {
    id: 'op-logic',
    category: 'Operators',
    prompt: 'What does this expression evaluate to?',
    code: '(!true && !false)',
    choices: ['true', '!true', 'false', '!false'],
    answer: 2,
    explanation:
      '`!true` is `false`, and `false && anything` short-circuits to `false`.',
  },
  {
    id: 'op-plus-string',
    category: 'Operators',
    prompt: 'What does this log?',
    code: "console.log(1 + '2')",
    choices: ["'12'", '3', "'3'", 'NaN'],
    answer: 0,
    explanation:
      "When one side of `+` is a string, the other side is converted to a string and the two are concatenated, so the result is `'12'`.",
  },
  {
    id: 'op-nullish',
    category: 'Operators',
    prompt: 'What does this log?',
    code: "console.log(0 ?? 'fallback', 0 || 'fallback')",
    choices: ['0 fallback', 'fallback fallback', '0 0', 'fallback 0'],
    answer: 0,
    explanation:
      "`??` only falls back for `null` and `undefined`, so `0 ?? 'fallback'` is `0`. `||` falls back for any falsy value, so `0 || 'fallback'` is `'fallback'`.",
  },

  // Functions
  {
    id: 'fn-invalid-declaration',
    category: 'Functions',
    prompt: 'Which of these is NOT a valid statement on its own line?',
    choices: [
      'function f() {}',
      'var f = function () {}',
      'function f(x, y, z) {}',
      'function () {}',
    ],
    answer: 3,
    explanation:
      'A function declaration needs a name. `function () {}` as a statement is a syntax error; it only works as an expression, for example `(function () {})` or `var f = function () {}`.',
  },
  {
    id: 'fn-missing-argument',
    category: 'Functions',
    prompt: 'What does this log?',
    code: 'const add = (a, b) => a + b\nconsole.log(add(2))',
    choices: ['2', 'NaN', 'undefined', 'It throws a TypeError'],
    answer: 1,
    explanation:
      'A missing argument is `undefined`, and `2 + undefined` is `NaN`. JavaScript does not check argument counts.',
  },
  {
    id: 'fn-default-param',
    category: 'Functions',
    prompt: 'What does this log?',
    code: 'function f(a, b = 2) {\n  return a + b\n}\nconsole.log(f(1))',
    choices: ['3', 'NaN', '1', '12'],
    answer: 0,
    explanation:
      'The default `b = 2` applies because `b` was not passed, so the result is `1 + 2`.',
  },
  {
    id: 'fn-closure',
    category: 'Functions',
    prompt: 'What does the last line log?',
    code: 'const make = () => {\n  let n = 0\n  return () => ++n\n}\nconst count = make()\ncount()\nconsole.log(count())',
    choices: ['0', '1', '2', 'undefined'],
    answer: 2,
    explanation:
      'The inner function closes over `n`. Each call increments the same variable, so the second call returns `2`.',
  },

  // Arrays
  {
    id: 'arr-push',
    category: 'Arrays',
    prompt: 'Which array method can change [1, 2, 3] to [1, 2, 3, 4]?',
    choices: ['Array.sort()', 'Array.push()', 'Array.slice()', 'Array.replace()'],
    answer: 1,
    explanation:
      '`push` appends to the end of the array in place. `sort` reorders, `slice` returns a copy, and `Array.replace` does not exist.',
  },
  {
    id: 'arr-parseint',
    category: 'Arrays',
    prompt: 'What does this log?',
    code: "console.log(['1', '2', '3'].map(parseInt))",
    choices: ['[1, 2, 3]', '[1, NaN, NaN]', '[NaN, NaN, NaN]', '[1, 2, 3, 4]'],
    answer: 1,
    explanation:
      '`map` passes `(value, index)`, and `parseInt` reads the second argument as the radix. `parseInt("2", 1)` and `parseInt("3", 2)` are `NaN`.',
  },
  {
    id: 'arr-default-sort',
    category: 'Arrays',
    prompt: 'What does this log?',
    code: 'console.log([10, 9, 1].sort())',
    choices: ['[1, 9, 10]', '[10, 9, 1]', '[1, 10, 9]', '[9, 10, 1]'],
    answer: 2,
    explanation:
      'Without a compare function, `sort` converts items to strings and compares them in order, so `"10"` sorts before `"9"`. Use `sort((a, b) => a - b)` for numbers.',
  },
  {
    id: 'arr-reference',
    category: 'Arrays',
    prompt: 'What does this log?',
    code: 'const a = [1, 2, 3]\nconst b = a\nb.push(4)\nconsole.log(a.length)',
    choices: ['3', '4', '1', 'undefined'],
    answer: 1,
    explanation:
      'Arrays are objects, and `b = a` copies the reference, not the array. Both names point to the same array, so `a.length` is `4`.',
  },

  // Scope
  {
    id: 'scope-loop-count',
    category: 'Scope',
    prompt: 'How many times will this loop run?',
    code: 'for (var i = 0; i < 5; i++) {\n  // …\n}',
    choices: ['2', '4', '5', '0'],
    answer: 2,
    explanation: '`i` takes the values 0, 1, 2, 3 and 4, which is five iterations.',
  },
  {
    id: 'scope-var-hoisting',
    category: 'Scope',
    prompt: 'What does this log?',
    code: 'console.log(x)\nvar x = 5',
    choices: ['5', 'undefined', 'null', 'ReferenceError'],
    answer: 1,
    explanation:
      '`var` declarations are hoisted and initialised with `undefined`. Only the assignment stays where it is written.',
  },
  {
    id: 'scope-let-tdz',
    category: 'Scope',
    prompt: 'What happens here?',
    code: 'console.log(y)\nlet y = 5',
    choices: ['It logs 5', 'It logs undefined', 'It logs null', 'It throws a ReferenceError'],
    answer: 3,
    explanation:
      '`let` is hoisted but not initialised. Reading it before the declaration is in the "temporal dead zone" and throws a `ReferenceError`.',
  },
  {
    id: 'scope-var-timeout',
    category: 'Scope',
    prompt: 'What does this log?',
    code: 'for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0)\n}',
    choices: ['0 1 2', '3 3 3', '2 2 2', '0 0 0'],
    answer: 1,
    explanation:
      '`var` is function scoped, so all three callbacks share one `i`. They run after the loop ends, when `i` is `3`. Use `let` to get `0 1 2`.',
  },

  // Async
  {
    id: 'async-order',
    category: 'Async',
    prompt: 'In what order are the letters logged?',
    code: "console.log('a')\nsetTimeout(() => console.log('b'), 0)\nPromise.resolve().then(() => console.log('c'))\nconsole.log('d')",
    choices: ['a b c d', 'a d b c', 'a d c b', 'a c d b'],
    answer: 2,
    explanation:
      'Synchronous code runs first (`a`, `d`). Promise callbacks are microtasks and run before the next timer task, so `c` comes before `b`.',
  },
  {
    id: 'async-returns-promise',
    category: 'Async',
    prompt: 'What does an async function always return?',
    choices: [
      'The value it returns',
      'A Promise',
      'undefined',
      'A callback',
    ],
    answer: 1,
    explanation:
      'An async function wraps its return value in a Promise. If it throws, the Promise rejects instead.',
  },
  {
    id: 'async-promise-all',
    category: 'Async',
    prompt: 'When does Promise.all([p1, p2]) reject?',
    choices: [
      'Only after both promises have rejected',
      'As soon as any one promise rejects',
      'Never; it always resolves',
      'Only if p1 rejects',
    ],
    answer: 1,
    explanation:
      '`Promise.all` rejects as soon as one input rejects. Use `Promise.allSettled` when you need every outcome.',
  },
  {
    id: 'async-fetch-404',
    category: 'Async',
    prompt: 'The server answers fetch("/missing") with HTTP 404. What happens to the Promise?',
    choices: [
      'It rejects with an error',
      'It resolves with a Response whose ok is false',
      'It never settles',
      'It resolves with null',
    ],
    answer: 1,
    explanation:
      '`fetch` only rejects on network failures. HTTP error statuses resolve normally, so check `response.ok` yourself.',
  },

  // Types
  {
    id: 'type-null',
    category: 'Types',
    prompt: 'What does this log?',
    code: 'console.log(typeof null)',
    choices: ["'null'", "'undefined'", "'object'", "'boolean'"],
    answer: 2,
    explanation:
      'A historical bug in the first JavaScript engine made `typeof null` return `"object"`. It was never fixed because too much code relies on it.',
  },
  {
    id: 'type-float',
    category: 'Types',
    prompt: 'What does this log?',
    code: 'console.log(0.1 + 0.2 === 0.3)',
    choices: ['true', 'false', 'NaN', 'It throws'],
    answer: 1,
    explanation:
      'Numbers are 64-bit floats, and `0.1 + 0.2` is `0.30000000000000004`. Compare with a tolerance instead.',
  },
  {
    id: 'type-coercion',
    category: 'Types',
    prompt: 'What does this log?',
    code: "console.log('5' - 2, '5' + 2)",
    choices: ['3 7', '3 52', '52 3', '7 52'],
    answer: 1,
    explanation:
      '`-` only works on numbers, so `"5"` becomes `5` and the result is `3`. `+` prefers string concatenation, giving `"52"`.',
  },
  {
    id: 'type-nan',
    category: 'Types',
    prompt: 'Which check reliably tells you a value is NaN?',
    choices: ['x === NaN', 'x == NaN', 'Number.isNaN(x)', 'typeof x === "NaN"'],
    answer: 2,
    explanation:
      '`NaN` is the only value not equal to itself, so `x === NaN` is always `false`. `Number.isNaN(x)` works, and `typeof NaN` is `"number"`.',
  },
]
