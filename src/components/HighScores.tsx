import type { ScoreEntry } from '../lib/scores.ts'

interface HighScoresProps {
  scores: readonly ScoreEntry[]
  highlight: number | null
  onNewGame: () => void
  onClear: () => void
}

export function HighScores({ scores, highlight, onNewGame, onClear }: HighScoresProps) {
  return (
    <section className="panel scores" aria-labelledby="scores-title">
      <h1 id="scores-title">Hall of Fame</h1>
      {scores.length === 0 ? (
        <p className="lede">No scores yet. Be the first!</p>
      ) : (
        <table>
          <caption className="sr-only">Top {scores.length} scores on this device</caption>
          <thead>
            <tr>
              <th scope="col">Rank</th>
              <th scope="col">Name</th>
              <th scope="col">Points</th>
              <th scope="col">Correct</th>
              <th scope="col">Topic</th>
            </tr>
          </thead>
          <tbody>
            {scores.map((s, i) => (
              <tr key={s.at} className={s.at === highlight ? 'mine' : undefined}>
                <th scope="row">{i + 1}</th>
                <td>{s.initials}</td>
                <td>{s.points}</td>
                <td>
                  {s.correct}/{s.total}
                </td>
                <td>{s.category === 'all' ? 'All' : s.category}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="row">
        <button type="button" className="primary" onClick={onNewGame}>
          New game
        </button>
        {scores.length > 0 && (
          <button type="button" className="secondary" onClick={onClear}>
            Clear high scores
          </button>
        )}
      </div>
      <p className="hint">Scores are stored on this device only.</p>
    </section>
  )
}
