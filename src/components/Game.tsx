import { useEffect, useRef } from 'react'
import type { Question } from '../lib/questions.ts'
import { WRONG_PENALTY_SECONDS, formatClock } from '../lib/quiz.ts'
import { CodeBlock } from './CodeBlock.tsx'

interface GameProps {
  question: Question
  index: number
  total: number
  secondsLeft: number
  /** Chosen answer once the question has been answered, otherwise null. */
  chosen: number | null
  isLast: boolean
  onAnswer: (choice: number) => void
  onNext: () => void
}

/** Renders `backtick` spans in explanations as <code>. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((part, i) =>
        part.startsWith('`') && part.endsWith('`') ? (
          <code key={i}>{part.slice(1, -1)}</code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}

export function Game({
  question,
  index,
  total,
  secondsLeft,
  chosen,
  isLast,
  onAnswer,
  onNext,
}: GameProps) {
  const answered = chosen !== null
  const nextRef = useRef<HTMLButtonElement>(null)
  const correct = answered && chosen === question.answer

  useEffect(() => {
    if (answered) nextRef.current?.focus()
  }, [answered])

  useEffect(() => {
    if (answered) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const n = Number(e.key)
      if (Number.isInteger(n) && n >= 1 && n <= question.choices.length) {
        onAnswer(n - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [answered, onAnswer, question.choices.length])

  return (
    <section className="panel game" aria-labelledby="question-prompt">
      <div className="status-row">
        <p className="pill">
          Question {index + 1}/{total}
        </p>
        <p className="pill">{question.category}</p>
        <p className={`pill timer${secondsLeft <= 10 ? ' urgent' : ''}`} role="timer" aria-label="Time left">
          <span aria-hidden="true">⏱</span> {formatClock(secondsLeft)}
        </p>
      </div>

      <h1 id="question-prompt" className="prompt">{question.prompt}</h1>
      {question.code && <CodeBlock code={question.code} />}

      <ul className="choices">
        {question.choices.map((choice, i) => {
          const state = !answered
            ? ''
            : i === question.answer
              ? ' correct'
              : i === chosen
                ? ' wrong'
                : ''
          return (
            <li key={choice}>
              <button
                type="button"
                className={`choice${state}`}
                disabled={answered}
                aria-keyshortcuts={String(i + 1)}
                onClick={() => onAnswer(i)}
              >
                <span className="key" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="choice-text">{choice}</span>
                {answered && i === question.answer && <span className="sr-only"> (correct answer)</span>}
                {answered && i === chosen && i !== question.answer && (
                  <span className="sr-only"> (your answer, incorrect)</span>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      <div role="status" aria-live="polite" className={answered ? `feedback ${correct ? 'good' : 'bad'}` : 'sr-only'}>
        {answered && (
          <>
            <p className="feedback-title">
              {correct ? 'Correct!' : `Not quite. Penalty: -${WRONG_PENALTY_SECONDS} seconds.`}
            </p>
            <p>
              <Rich text={question.explanation} />
            </p>
          </>
        )}
      </div>

      {answered && (
        <button type="button" className="primary" ref={nextRef} onClick={onNext}>
          {isLast ? 'See result' : 'Next question'}
        </button>
      )}
    </section>
  )
}
