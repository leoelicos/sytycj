import { useCallback, useEffect, useReducer, useState } from 'react'
import { Game } from './components/Game.tsx'
import { Header } from './components/Header.tsx'
import { HighScores } from './components/HighScores.tsx'
import { Result } from './components/Result.tsx'
import { Splash } from './components/Splash.tsx'
import { useTheme } from './hooks/useTheme.ts'
import {
  computePoints,
  countCorrect,
  initialState,
  pickQuestions,
  quizReducer,
  type CategoryChoice,
} from './lib/quiz.ts'
import { addScore, readScores, writeScores, type ScoreEntry } from './lib/scores.ts'

export default function App() {
  const { theme, cycleTheme } = useTheme()
  const [state, dispatch] = useReducer(quizReducer, initialState)
  const [scores, setScores] = useState<ScoreEntry[]>(() => readScores())
  const [highlight, setHighlight] = useState<number | null>(null)

  useEffect(() => {
    if (state.phase !== 'playing') return
    const id = window.setInterval(() => dispatch({ type: 'tick' }), 1000)
    return () => window.clearInterval(id)
  }, [state.phase])

  const start = useCallback((category: CategoryChoice) => {
    setHighlight(null)
    dispatch({ type: 'start', category, questions: pickQuestions(category) })
  }, [])

  const answer = useCallback((choice: number) => dispatch({ type: 'answer', choice }), [])
  const next = useCallback(() => dispatch({ type: 'next' }), [])

  const correct = countCorrect(state.questions, state.answers)
  const points = computePoints(correct, state.secondsLeft)
  const question = state.questions[state.index]

  const save = (initials: string) => {
    const at = Date.now()
    const entry: ScoreEntry = {
      initials,
      points,
      correct,
      total: state.questions.length,
      secondsLeft: state.secondsLeft,
      category: state.category,
      at,
    }
    const updated = addScore(scores, entry)
    setScores(updated)
    writeScores(updated)
    setHighlight(at)
    dispatch({ type: 'showScores' })
  }

  const clear = () => {
    setScores([])
    writeScores([])
    setHighlight(null)
  }

  return (
    <div className="app">
      <Header
        theme={theme}
        onCycleTheme={cycleTheme}
        onHome={() => dispatch({ type: 'goSplash' })}
        onScores={() => dispatch({ type: 'showScores' })}
        scoresActive={state.phase === 'scores'}
      />
      <main id="main">
        {state.phase === 'splash' && <Splash onStart={start} />}
        {(state.phase === 'playing' || state.phase === 'reviewing') && question && (
          <Game
            key={question.id}
            question={question}
            index={state.index}
            total={state.questions.length}
            secondsLeft={state.secondsLeft}
            chosen={state.phase === 'reviewing' ? (state.answers[state.index] ?? null) : null}
            isLast={state.index === state.questions.length - 1 || state.secondsLeft <= 0}
            onAnswer={answer}
            onNext={next}
          />
        )}
        {state.phase === 'finished' && (
          <Result
            questions={state.questions}
            answers={state.answers}
            correct={correct}
            secondsLeft={state.secondsLeft}
            points={points}
            category={state.category}
            endReason={state.endReason ?? 'complete'}
            onSave={save}
            onPlayAgain={() => dispatch({ type: 'goSplash' })}
          />
        )}
        {state.phase === 'scores' && (
          <HighScores
            scores={scores}
            highlight={highlight}
            onNewGame={() => dispatch({ type: 'goSplash' })}
            onClear={clear}
          />
        )}
      </main>
      <footer className="site-footer">
        <p>
          Made by <a href="https://github.com/leoelicos">Leo Wong</a>. Source on{' '}
          <a href="https://github.com/leoelicos/sytycj">GitHub</a>.
        </p>
      </footer>
    </div>
  )
}
