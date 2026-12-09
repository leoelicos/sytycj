import { useState, type FormEvent } from 'react'
import type { Question } from '../lib/questions.ts'
import { affirmation, type EndReason } from '../lib/quiz.ts'
import { sanitizeInitials } from '../lib/scores.ts'
import { resultGrid, shareResult, shareText, type ShareOutcome } from '../lib/share.ts'

interface ResultProps {
  questions: readonly Question[]
  answers: readonly (number | null)[]
  correct: number
  secondsLeft: number
  points: number
  category: string
  endReason: EndReason
  onSave: (initials: string) => void
  onPlayAgain: () => void
}

const OUTCOME_MESSAGE: Record<ShareOutcome, string> = {
  shared: 'Shared!',
  copied: 'Copied to clipboard.',
  failed: 'Sharing is not available here. Select the text above and copy it.',
}

export function Result({
  questions,
  answers,
  correct,
  secondsLeft,
  points,
  category,
  endReason,
  onSave,
  onPlayAgain,
}: ResultProps) {
  const [initials, setInitials] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [outcome, setOutcome] = useState<ShareOutcome | null>(null)

  const text = shareText({ questions, answers, correct, secondsLeft, points, category })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean = sanitizeInitials(initials)
    if (clean.length === 0) {
      setInvalid(true)
      return
    }
    onSave(clean)
  }

  return (
    <section className="panel result" aria-labelledby="result-title">
      <h1 id="result-title" className="score">
        <span className="sr-only">Score: </span>
        {correct}/{questions.length}
      </h1>
      <p className="lede">
        {endReason === 'time' && <strong>Time&apos;s up! </strong>}
        {affirmation(correct, questions.length)}
      </p>
      <p className="points">
        {points} points · {Math.max(0, secondsLeft)} seconds left
      </p>
      <p className="grid" aria-hidden="true">
        {resultGrid(questions, answers)}
      </p>

      <form className="initials" onSubmit={submit} noValidate>
        <label htmlFor="initials">Enter your initials for the Hall of Fame</label>
        <div className="row">
          <input
            id="initials"
            name="initials"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="characters"
            maxLength={3}
            value={initials}
            aria-invalid={invalid}
            aria-describedby={invalid ? 'initials-error' : undefined}
            onChange={(e) => {
              setInitials(sanitizeInitials(e.target.value))
              setInvalid(false)
            }}
          />
          <button type="submit" className="primary">
            Save score
          </button>
        </div>
        {invalid && (
          <p id="initials-error" role="alert" className="error">
            Please enter 1 to 3 letters or numbers.
          </p>
        )}
      </form>

      <div className="share">
        <pre className="share-text" aria-label="Shareable result">
          {text}
        </pre>
        <button
          type="button"
          className="secondary"
          onClick={() => {
            void shareResult(text).then(setOutcome)
          }}
        >
          Share result
        </button>
        <p role="status" className="hint">
          {outcome ? OUTCOME_MESSAGE[outcome] : ''}
        </p>
      </div>

      <h2>Review</h2>
      <ol className="review">
        {questions.map((q, i) => {
          const a = answers[i]
          const status = a === null || a === undefined ? 'skipped' : a === q.answer ? 'correct' : 'incorrect'
          return (
            <li key={q.id} className={`review-item ${status}`}>
              <p className="review-prompt">
                <span className="sr-only">{status}: </span>
                {q.prompt}
              </p>
              <p className="review-answer">
                {status === 'skipped' ? 'Not answered. ' : status === 'incorrect' ? `You said ${q.choices[a as number]}. ` : ''}
                Answer: <strong>{q.choices[q.answer]}</strong>
              </p>
            </li>
          )
        })}
      </ol>

      <button type="button" className="secondary" onClick={onPlayAgain}>
        Play again
      </button>
    </section>
  )
}
