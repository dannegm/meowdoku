import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';

// Bottom sheet on phones, centered card from `sm` up.
export const Dialog = ({ open, onOpenChange, title, description, children }) => (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
        <DialogPrimitive.Portal>
            <DialogPrimitive.Backdrop className='fixed inset-0 z-50 bg-black/60 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0' />
            <DialogPrimitive.Popup className='fixed inset-x-0 bottom-0 z-50 flex flex-col gap-4 rounded-t-3xl border-t bg-card p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] data-closed:animate-out data-closed:slide-out-to-bottom data-open:animate-in data-open:slide-in-from-bottom sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-sm sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:border'>
                <DialogPrimitive.Title className='font-heading text-xl font-bold'>
                    {title}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className='text-sm text-muted-foreground'>
                    {description}
                </DialogPrimitive.Description>
                <div className='flex flex-col gap-2'>{children}</div>
            </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
);
