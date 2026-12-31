import { Select as SelectPrimitive } from '@base-ui/react/select';
import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react';

import { cn } from '@/helpers/utils';

// The shadcn select (Base UI), with the flat look of the app. `items` are `{ value, label }`.
export const Select = ({ items, value, onValueChange, className, ...props }) => (
    <SelectPrimitive.Root items={items} value={value} onValueChange={onValueChange}>
        <SelectPrimitive.Trigger
            data-slot='select-trigger'
            className={cn(
                'flex h-10 items-center justify-between gap-2 rounded-xl bg-background px-3 text-sm outline-none select-none focus-visible:ring-2 focus-visible:ring-ring',
                className,
            )}
            {...props}
        >
            <SelectPrimitive.Value />
            <SelectPrimitive.Icon
                render={<CaretDownIcon weight='bold' className='size-3.5 text-muted-foreground' />}
            />
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
            <SelectPrimitive.Positioner
                sideOffset={4}
                alignItemWithTrigger={false}
                className='z-50'
            >
                <SelectPrimitive.Popup
                    data-slot='select-content'
                    className='max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-xl bg-background p-1 text-foreground ring-1 ring-muted-foreground/25 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95'
                >
                    <SelectPrimitive.List>
                        {items.map(item => (
                            <SelectPrimitive.Item
                                key={item.value}
                                value={item.value}
                                data-slot='select-item'
                                className='flex cursor-default items-center justify-between gap-4 rounded-lg px-2.5 py-2 text-sm outline-none select-none data-highlighted:bg-card'
                            >
                                <SelectPrimitive.ItemText>{item.label}</SelectPrimitive.ItemText>
                                <SelectPrimitive.ItemIndicator
                                    render={
                                        <CheckIcon weight='bold' className='size-4 text-brand' />
                                    }
                                />
                            </SelectPrimitive.Item>
                        ))}
                    </SelectPrimitive.List>
                </SelectPrimitive.Popup>
            </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
);
