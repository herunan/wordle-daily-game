import { useEffect, useState } from 'react';
import { clsx } from 'clsx';

export default function Tile({ letter, state, delay = 0 }) {
    const [animationState, setAnimationState] = useState('idle');

    useEffect(() => {
        if (state !== 'empty' && state !== 'tbd') {
            setAnimationState('flipping');
            const timer = setTimeout(() => {
                setAnimationState('revealed');
            }, delay + 300);
            return () => clearTimeout(timer);
        }
    }, [state, delay]);

    const getBgColor = () => {
        if (animationState !== 'revealed') return 'bg-zinc-800 border-zinc-700';

        switch (state) {
            case 'correct':
                return 'bg-emerald-600 border-emerald-500';
            case 'present':
                return 'bg-amber-600 border-amber-500';
            case 'absent':
                return 'bg-zinc-700 border-zinc-600';
            default:
                return 'bg-zinc-800 border-zinc-700';
        }
    };

    return (
        <div
            className={clsx(
                'w-14 h-14 sm:w-16 sm:h-16 border-2 rounded-lg flex items-center justify-center text-2xl sm:text-3xl font-bold transition-all duration-300',
                getBgColor(),
                letter && state === 'tbd' && 'border-zinc-500 scale-105',
                animationState === 'flipping' && 'animate-flip-in',
                animationState === 'revealed' && 'animate-flip-out'
            )}
            style={{ animationDelay: `${delay}ms` }}
        >
            {letter}
        </div>
    );
}
