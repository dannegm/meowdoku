import { Popover as PopoverPrimitive } from '@base-ui/react/popover';

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

export const PopoverContent = ({ children }) => (
    <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner sideOffset={8} collisionPadding={16} className='z-50'>
            <PopoverPrimitive.Popup className='w-64 rounded-2xl border bg-card p-3 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95'>
                {children}
            </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
);
