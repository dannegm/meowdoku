import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Color from 'color';
import { DiceFiveIcon, EyedropperIcon } from '@phosphor-icons/react';
import { Slider } from '@base-ui/react/slider';
import { cn } from '@/helpers/utils';

const supportsEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;

const hexToHsl = hex => {
    try {
        const c = Color(hex);
        return [c.hue(), c.saturationl(), c.lightness()];
    } catch {
        return [0, 100, 50];
    }
};

const slToPosition = (s, l) => {
    const x = s / 100;
    const topL = x < 0.01 ? 100 : 50 + 50 * (1 - x);
    const y = topL > 0 ? 1 - l / topL : 0;
    return [Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, y))];
};

const positionToSl = (x, y) => {
    const s = x * 100;
    const topL = x < 0.01 ? 100 : 50 + 50 * (1 - x);
    return [s, topL * (1 - y)];
};

const MODES = ['hex', 'rgb', 'hsl'];

const ColorFormatInput = ({ mode, onModeChange, h, s, l, hexInput, onHexChange }) => {
    const cycleMode = () => onModeChange(MODES[(MODES.indexOf(mode) + 1) % MODES.length]);

    const displayValue = (() => {
        if (mode === 'rgb') {
            const [r, g, b] = Color.hsl(h, s, l).rgb().array().map(Math.round);
            return `${r}, ${g}, ${b}`;
        }
        if (mode === 'hsl') {
            return `${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%`;
        }
        return hexInput;
    })();

    return (
        <div className='flex h-10 min-w-0 flex-1 items-center overflow-hidden rounded-lg bg-muted'>
            <button
                type='button'
                onClick={cycleMode}
                className='h-full px-3 font-mono text-xs text-muted-foreground uppercase'
            >
                {mode}
            </button>
            <input
                value={displayValue}
                onChange={mode === 'hex' ? onHexChange : undefined}
                readOnly={mode !== 'hex'}
                maxLength={mode === 'hex' ? 7 : undefined}
                // 16px keeps iOS from zooming in on focus.
                className='h-full min-w-0 flex-1 bg-transparent px-1.5 font-mono text-base outline-none'
            />
        </div>
    );
};

export const ColorSelector = ({ value = '#6366f1', onChange, className }) => {
    const [h, setH] = useState(0);
    const [s, setS] = useState(100);
    const [l, setL] = useState(50);
    const [hexInput, setHexInput] = useState(value);
    const [mode, setMode] = useState('hex');
    const prevValue = useRef(null);
    const isDragging = useRef(false);
    const $gradient = useRef(null);

    useEffect(() => {
        if (value !== prevValue.current) {
            prevValue.current = value;
            const [h0, s0, l0] = hexToHsl(value);
            setH(h0);
            setS(s0);
            setL(l0);
            setHexInput(value);
        }
    }, [value]);

    const emit = useCallback(
        (newH, newS, newL) => {
            try {
                const hex = Color.hsl(newH, newS, newL).hex();
                prevValue.current = hex;
                setHexInput(hex);
                onChange?.(hex);
            } catch {}
        },
        [onChange],
    );

    const handlePointer = useCallback(
        e => {
            if (!$gradient.current) return;
            const rect = $gradient.current.getBoundingClientRect();
            const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
            const [newS, newL] = positionToSl(x, y);
            setS(newS);
            setL(newL);
            emit(h, newS, newL);
        },
        [h, emit],
    );

    useEffect(() => {
        const onMove = e => {
            if (isDragging.current) handlePointer(e);
        };
        const onUp = () => {
            isDragging.current = false;
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
        return () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
        };
    }, [handlePointer]);

    const handleHueChange = useCallback(
        newH => {
            setH(newH);
            emit(newH, s, l);
        },
        [s, l, emit],
    );

    const handleHexInput = useCallback(
        e => {
            const v = e.target.value;
            setHexInput(v);
            if (/^#[0-9a-fA-F]{6}$/.test(v)) {
                const [newH, newS, newL] = hexToHsl(v);
                prevValue.current = v;
                setH(newH);
                setS(newS);
                setL(newL);
                onChange?.(v.toUpperCase());
            }
        },
        [onChange],
    );

    const handleEyeDropper = useCallback(async () => {
        try {
            const ed = new EyeDropper();
            const { sRGBHex } = await ed.open();
            const [newH, newS, newL] = hexToHsl(sRGBHex);
            prevValue.current = sRGBHex;
            setH(newH);
            setS(newS);
            setL(newL);
            setHexInput(sRGBHex);
            onChange?.(sRGBHex);
        } catch {}
    }, [onChange]);

    // Mid saturation and lightness, so a random color still reads under a cat.
    const handleRandom = useCallback(() => {
        const newH = Math.round(Math.random() * 360);
        const newS = Math.round(55 + Math.random() * 30);
        const newL = Math.round(38 + Math.random() * 14);
        setH(newH);
        setS(newS);
        setL(newL);
        emit(newH, newS, newL);
    }, [emit]);

    const [posX, posY] = slToPosition(s, l);

    const background = useMemo(
        () =>
            `linear-gradient(0deg, #000, transparent), linear-gradient(90deg, #fff, transparent), hsl(${h}, 100%, 50%)`,
        [h],
    );

    return (
        <div className={cn('flex flex-col gap-3', className)}>
            <div
                ref={$gradient}
                data-base-ui-swipe-ignore
                className='relative h-36 w-full cursor-crosshair touch-none rounded-md'
                style={{ background }}
                onPointerDown={e => {
                    e.preventDefault();
                    isDragging.current = true;
                    handlePointer(e.nativeEvent);
                }}
            >
                <div
                    className='pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm shadow-black/50'
                    style={{ left: `${posX * 100}%`, top: `${posY * 100}%` }}
                />
            </div>

            <Slider.Root
                data-base-ui-swipe-ignore
                className='relative flex h-4 w-full touch-none select-none'
                max={360}
                step={1}
                value={h}
                onValueChange={handleHueChange}
            >
                <Slider.Control className='flex w-full items-center'>
                    <Slider.Track className='relative my-0.5 h-3 w-full grow rounded-full bg-[linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)]'>
                        <Slider.Indicator className='absolute h-full' />
                    </Slider.Track>
                    <Slider.Thumb className='block size-4 rounded-full border-2 border-white bg-white shadow-sm shadow-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring' />
                </Slider.Control>
            </Slider.Root>

            <div className='flex items-center gap-2'>
                {supportsEyeDropper && (
                    <button
                        type='button'
                        aria-label='Tomar un color de la pantalla'
                        className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted'
                        onClick={handleEyeDropper}
                    >
                        <EyedropperIcon weight='bold' className='size-5' />
                    </button>
                )}
                <ColorFormatInput
                    mode={mode}
                    onModeChange={setMode}
                    h={h}
                    s={s}
                    l={l}
                    hexInput={hexInput}
                    onHexChange={handleHexInput}
                />
                <button
                    type='button'
                    aria-label='Color al azar'
                    className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted'
                    onClick={handleRandom}
                >
                    <DiceFiveIcon weight='bold' className='size-5' />
                </button>
            </div>
        </div>
    );
};
