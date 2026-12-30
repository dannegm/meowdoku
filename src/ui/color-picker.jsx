import { useRef, useState } from 'react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { Button } from '@/ui/button';
import { ColorSelector } from '@/ui/color-selector';
import { Drawer, DrawerContent, DrawerTrigger } from '@/ui/drawer';
import { Popover, PopoverContent, PopoverTrigger } from '@/ui/popover';

// Changes preview live; only confirming keeps them, any other way of closing restores the color.
export const ColorPicker = ({ value, onChange, children }) => {
    const [open, setOpen] = useState(false);
    const [color, setColor] = useState(value || '#6366f1');
    const initial = useRef(value);
    const isMobile = useMediaQuery('(max-width: 639px)');

    const preview = hex => {
        setColor(hex);
        onChange?.(hex);
    };

    const close = confirmed => {
        if (!confirmed) onChange?.(initial.current);
        setOpen(false);
    };

    const handleOpenChange = next => {
        if (!next) return close(false);
        initial.current = value;
        setColor(value);
        setOpen(true);
    };

    const content = (
        <div className='flex flex-col gap-3'>
            <ColorSelector value={color} onChange={preview} />
            <div className='flex gap-2'>
                <Button
                    variant='secondary'
                    className='h-11 flex-1 bg-muted px-2 text-base'
                    onClick={() => close(false)}
                >
                    Cancelar
                </Button>
                <Button className='h-11 flex-1 px-2 text-base' onClick={() => close(true)}>
                    Confirmar
                </Button>
            </div>
        </div>
    );

    // A bottom drawer on phones, where a popover next to the swatch is cramped.
    if (isMobile) {
        return (
            <Drawer open={open} onOpenChange={handleOpenChange}>
                <DrawerTrigger render={children} />
                <DrawerContent title='Elige un color'>{content}</DrawerContent>
            </Drawer>
        );
    }

    return (
        <Popover open={open} onOpenChange={handleOpenChange}>
            <PopoverTrigger render={children} />
            <PopoverContent>{content}</PopoverContent>
        </Popover>
    );
};
