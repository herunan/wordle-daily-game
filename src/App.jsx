import { useState, useEffect } from 'react';
import { HelpCircle, Share2, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';
import GameBoard from './components/GameBoard';
import Keyboard from './components/Keyboard';
import Modal from './components/Modal';
import { getDailyWord } from './lib/words';

function App() {
  const [targetWord] = useState(() => getDailyWord());
  const [guesses, setGuesses] = useState([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [gameState, setGameState] = useState('playing'); // playing, won, lost
  const [letterStates, setLetterStates] = useState({});
  const [showHelp, setShowHelp] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [notification, setNotification] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameState !== 'playing') return;

      if (e.key === 'Enter') {
        handleKeyPress('ENTER');
      } else if (e.key === 'Backspace') {
        handleKeyPress('BACK');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleKeyPress(e.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentGuess, gameState, guesses]);

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(''), 2000);
  };

  const handleKeyPress = (key) => {
    if (gameState !== 'playing') return;

    if (key === 'ENTER') {
      if (currentGuess.length !== 5) {
        showNotification('Not enough letters');
        return;
      }

      // Check the guess
      const newGuess = {
        letters: currentGuess.split(''),
        states: [],
      };

      const targetLetters = targetWord.split('');
      const guessLetters = currentGuess.split('');
      const letterCount = {};

      // Count letters in target
      targetLetters.forEach(letter => {
        letterCount[letter] = (letterCount[letter] || 0) + 1;
      });

      // First pass: mark correct letters
      const states = Array(5).fill('absent');
      guessLetters.forEach((letter, i) => {
        if (letter === targetLetters[i]) {
          states[i] = 'correct';
          letterCount[letter]--;
        }
      });

      // Second pass: mark present letters
      guessLetters.forEach((letter, i) => {
        if (states[i] === 'absent' && letterCount[letter] > 0) {
          states[i] = 'present';
          letterCount[letter]--;
        }
      });

      newGuess.states = states;

      // Update letter states for keyboard
      const newLetterStates = { ...letterStates };
      guessLetters.forEach((letter, i) => {
        const currentState = newLetterStates[letter];
        const newState = states[i];

        if (!currentState ||
          newState === 'correct' ||
          (newState === 'present' && currentState !== 'correct')) {
          newLetterStates[letter] = newState;
        }
      });
      setLetterStates(newLetterStates);

      const newGuesses = [...guesses, newGuess];
      setGuesses(newGuesses);
      setCurrentGuess('');

      // Check win/loss
      if (currentGuess === targetWord) {
        setGameState('won');
        setTimeout(() => {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
          setShowStats(true);
        }, 1500);
      } else if (newGuesses.length === 6) {
        setGameState('lost');
        setTimeout(() => setShowStats(true), 1500);
      }
    } else if (key === 'BACK') {
      setCurrentGuess(currentGuess.slice(0, -1));
    } else if (currentGuess.length < 5) {
      setCurrentGuess(currentGuess + key);
    }
  };

  const shareResults = () => {
    const emojiMap = {
      correct: '🟩',
      present: '🟨',
      absent: '⬛',
    };

    let text = `Wordle ${guesses.length}/6\n\n`;
    guesses.forEach(guess => {
      text += guess.states.map(state => emojiMap[state]).join('') + '\n';
    });

    navigator.clipboard.writeText(text).then(() => {
      showNotification('Copied to clipboard!');
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => setShowHelp(true)}
            className="p-2 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <HelpCircle size={24} />
          </button>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            Wordle
          </h1>
          <button
            onClick={() => setShowStats(true)}
            className="p-2 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <Trophy size={24} />
          </button>
        </div>
      </header>

      {/* Notification */}
      {notification && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-zinc-800 px-6 py-3 rounded-lg shadow-lg z-50 animate-pop">
          {notification}
        </div>
      )}

      {/* Game Board */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <GameBoard
          guesses={guesses}
          currentGuess={currentGuess}
          gameState={gameState}
        />
        <Keyboard onKeyPress={handleKeyPress} letterStates={letterStates} />
      </main>

      {/* Help Modal */}
      <Modal isOpen={showHelp} onClose={() => setShowHelp(false)} title="How to Play">
        <div className="space-y-4 text-zinc-300">
          <p>Guess the word in 6 tries. After each guess, the color of the tiles will change to show how close your guess was.</p>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-emerald-600 rounded flex items-center justify-center font-bold">
                W
              </div>
              <p><span className="font-bold text-emerald-400">Green</span> - Letter is correct and in the right spot</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-amber-600 rounded flex items-center justify-center font-bold">
                O
              </div>
              <p><span className="font-bold text-amber-400">Yellow</span> - Letter is in the word but wrong spot</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-zinc-700 rounded flex items-center justify-center font-bold">
                R
              </div>
              <p><span className="font-bold text-zinc-400">Gray</span> - Letter is not in the word</p>
            </div>
          </div>

          <p className="text-sm text-zinc-400 pt-4 border-t border-zinc-800">
            A new word is available each day!
          </p>
        </div>
      </Modal>

      {/* Stats Modal */}
      <Modal isOpen={showStats} onClose={() => setShowStats(false)} title="Game Over">
        <div className="space-y-6 text-center">
          {gameState === 'won' ? (
            <>
              <div className="text-6xl">🎉</div>
              <h3 className="text-2xl font-bold text-emerald-400">Congratulations!</h3>
              <p className="text-zinc-300">You guessed the word in {guesses.length} {guesses.length === 1 ? 'try' : 'tries'}!</p>
            </>
          ) : (
            <>
              <div className="text-6xl">😔</div>
              <h3 className="text-2xl font-bold text-zinc-400">Better luck tomorrow!</h3>
              <p className="text-zinc-300">The word was: <span className="font-bold text-emerald-400">{targetWord}</span></p>
            </>
          )}

          <button
            onClick={shareResults}
            className="w-full bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
          >
            <Share2 size={20} />
            Share Results
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default App;
