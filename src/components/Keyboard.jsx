import { clsx } from 'clsx';

const KEYBOARD_ROWS = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK']
];

export default function Keyboard({ onKeyPress, letterStates }) {
    const getKeyColor = (key) => {
        const state = letterStates[key];
        if (!state) return 'bg-zinc-700 hover:bg-zinc-600';

        switch (state) {
            case 'correct':
                return 'bg-emerald-600 hover:bg-emerald-500';
            case 'present':
                return 'bg-amber-600 hover:bg-amber-500';
            case 'absent':
                return 'bg-zinc-800 hover:bg-zinc-700';
            default:
                return 'bg-zinc-700 hover:bg-zinc-600';
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto px-2">
            {KEYBOARD_ROWS.map((row, i) => (
                <div key={i} className="flex justify-center gap-1 mb-2">
                    {row.map((key) => (
                        <button
                            key={key}
                            onClick={() => onKeyPress(key)}
                            className={clsx(
                                'rounded font-bold text-sm sm:text-base transition-all duration-200 active:scale-95',
                                key.length > 1 ? 'px-4 py-4 sm:px-6' : 'px-3 py-4 sm:px-4',
                                getKeyColor(key)
                            )}
                        >
                            {key === 'BACK' ? '⌫' : key}
                        </button>
                    ))}
                </div>
            ))}
        </div>
    );
}
