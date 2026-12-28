import { Switch as SwitchPrimitive } from '@base-ui/react/switch';

export const Switch = props => (
    <SwitchPrimitive.Root
        data-slot='switch'
        className='flex h-8 w-14 shrink-0 cursor-pointer rounded-full bg-muted p-1 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring data-checked:bg-success'
        {...props}
    >
        <SwitchPrimitive.Thumb className='size-6 rounded-full bg-white transition-[translate] duration-200 data-checked:translate-x-6' />
    </SwitchPrimitive.Root>
);
