import Tile from './Tile';

export default function GameBoard({ guesses, currentGuess, gameState }) {
    const rows = 6;
    const cols = 5;

    const getRowTiles = (rowIndex) => {
        if (rowIndex < guesses.length) {
            // Completed guess
            return guesses[rowIndex].letters.map((letter, i) => ({
                letter,
                state: guesses[rowIndex].states[i],
            }));
        } else if (rowIndex === guesses.length && gameState === 'playing') {
            // Current guess row
            const tiles = [];
            for (let i = 0; i < cols; i++) {
                tiles.push({
                    letter: currentGuess[i] || '',
                    state: 'tbd',
                });
            }
            return tiles;
        } else {
            // Empty row
            return Array(cols).fill({ letter: '', state: 'empty' });
        }
    };

    return (
        <div className="flex flex-col gap-2 mb-8">
            {Array.from({ length: rows }).map((_, rowIndex) => (
                <div key={rowIndex} className="flex gap-2 justify-center">
                    {getRowTiles(rowIndex).map((tile, colIndex) => (
                        <Tile
                            key={colIndex}
                            letter={tile.letter}
                            state={tile.state}
                            delay={colIndex * 100}
                        />
                    ))}
                </div>
            ))}
        </div>
    );
}
