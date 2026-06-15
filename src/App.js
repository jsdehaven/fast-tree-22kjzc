import React, { useEffect, useMemo, useState } from "react";
import "./styles.css";

const SIZE = 4;
const TILE_COUNT = SIZE * SIZE;
const EMPTY_TILE = TILE_COUNT - 1;

const IMAGE_URL =
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&h=900&q=80";

function solvedBoard() {
  return Array.from({ length: TILE_COUNT }, (_, i) => i);
}

function row(i) {
  return Math.floor(i / SIZE);
}

function col(i) {
  return i % SIZE;
}

function adjacent(a, b) {
  return Math.abs(row(a) - row(b)) + Math.abs(col(a) - col(b)) === 1;
}

function swap(board, a, b) {
  const copy = [...board];
  [copy[a], copy[b]] = [copy[b], copy[a]];
  return copy;
}

function isSolved(board) {
  return board.every((tile, i) => tile === i);
}

function legalMoves(board) {
  const empty = board.indexOf(EMPTY_TILE);
  return [empty - SIZE, empty + SIZE, empty - 1, empty + 1].filter(
    (i) => i >= 0 && i < TILE_COUNT && adjacent(i, empty)
  );
}

function shuffleBoard(depth = 40) {
  let board = solvedBoard();
  let previousEmpty = null;

  for (let i = 0; i < depth; i++) {
    const empty = board.indexOf(EMPTY_TILE);
    let options = legalMoves(board);

    if (previousEmpty !== null && options.length > 1) {
      options = options.filter((i) => i !== previousEmpty);
    }

    const move = options[Math.floor(Math.random() * options.length)];
    previousEmpty = empty;
    board = swap(board, empty, move);
  }

  return isSolved(board) ? shuffleBoard(depth) : board;
}

function formatTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${min}:${String(sec).padStart(2, "0")}`;
}

export default function App() {
  const initialBoard = useMemo(() => shuffleBoard(40), []);
  const [board, setBoard] = useState(initialBoard);
  const [startBoard, setStartBoard] = useState(initialBoard);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    if (!started || solved) return;

    const timer = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [started, solved]);

  function moveTile(position) {
    if (solved) return;

    const empty = board.indexOf(EMPTY_TILE);
    if (!adjacent(position, empty)) return;

    setStarted(true);

    const next = swap(board, position, empty);
    setBoard(next);
    setMoves((m) => m + 1);

    if (isSolved(next)) {
      setSolved(true);
    }
  }

  function newGame(depth = 40) {
    const next = shuffleBoard(depth);
    setBoard(next);
    setStartBoard(next);
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    setSolved(false);
  }

  function resetGame() {
    setBoard(startBoard);
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    setSolved(false);
  }

  return (
    <main className="page">
      <section className="game">
        <h1>Daily Slide</h1>
        <p className="subtitle">Clear tiles. Blurry clue. Fewest moves wins.</p>

        <div className="top">
          <div>
            <div className="label">Blurry Reference</div>
            <div className="reference" />
          </div>

          <div className="stats">
            <div>
              <strong>{moves}</strong>
              <span>Moves</span>
            </div>
            <div>
              <strong>{formatTime(seconds)}</strong>
              <span>Time</span>
            </div>
            <div>
              <strong>4×4</strong>
              <span>Puzzle</span>
            </div>
          </div>
        </div>

        <div className="board">
          {board.map((tile, position) => {
            const empty = tile === EMPTY_TILE;

            const style = empty
              ? {}
              : {
                  backgroundImage: `url(${IMAGE_URL})`,
                  backgroundPosition: `${(col(tile) / (SIZE - 1)) * 100}% ${
                    (row(tile) / (SIZE - 1)) * 100
                  }%`,
                };

            return (
              <button
                key={position}
                className={empty ? "tile empty" : "tile"}
                style={style}
                onClick={() => moveTile(position)}
              />
            );
          })}
        </div>

        <div className="buttons">
          <button onClick={() => newGame(40)}>New Shuffle</button>
          <button onClick={() => newGame(10)} className="secondary">
            Easy Test
          </button>
          <button onClick={resetGame} className="secondary">
            Reset
          </button>
        </div>

        {solved && (
          <div className="solved">
            <h2>Solved!</h2>
            <p>
              {moves} moves · {formatTime(seconds)}
            </p>
            <div className="fullImage" />
          </div>
        )}
      </section>
    </main>
  );
}
