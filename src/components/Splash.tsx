import { useState } from 'react'
import { CATEGORIES, QUESTIONS } from '../lib/questions.ts'
import {
  ROUND_QUESTIONS,
  ROUND_SECONDS,
  WRONG_PENALTY_SECONDS,
  isCategoryChoice,
  type CategoryChoice,
} from '../lib/quiz.ts'

interface SplashProps {
  onStart: (category: CategoryChoice) => void
}

export function Splash({ onStart }: SplashProps) {
  const [category, setCategory] = useState<CategoryChoice>('all')

  return (
    <section className="panel splash" aria-labelledby="splash-title">
      <img className="splash-logo" src="./logo.svg" alt="" width={112} height={112} />
      <h1 id="splash-title">So You Think You Can JavaScript?</h1>
      <p className="lede">
        {ROUND_QUESTIONS} questions, {ROUND_SECONDS} seconds. A wrong answer costs{' '}
        {WRONG_PENALTY_SECONDS} seconds, and every answer comes with an explanation.
      </p>

      <fieldset className="chips">
        <legend>Topic</legend>
        {(['all', ...CATEGORIES] as const).map((c) => (
          <label key={c} className="chip">
            <input
              type="radio"
              name="category"
              value={c}
              checked={category === c}
              onChange={(e) => {
                const value = e.target.value
                if (isCategoryChoice(value)) setCategory(value)
              }}
            />
            <span>{c === 'all' ? `All (${QUESTIONS.length})` : c}</span>
          </label>
        ))}
      </fieldset>

      <button type="button" className="primary" onClick={() => onStart(category)}>
        Ready?
      </button>
      <p className="hint">Tip: press 1 to 4 to answer, then Enter to continue.</p>
    </section>
  )
}
