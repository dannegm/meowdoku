import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';

import { useMediaQuery } from '@/hooks/use-media-query';
import { Drawer, DrawerContent } from '@/ui/drawer';

// A drawer on phones, a centered card from `sm` up.
export const Dialog = ({ open, onOpenChange, title, description, art, children }) => {
    const isMobile = useMediaQuery('(max-width: 639px)');

    if (isMobile) {
        return (
            <Drawer open={open} onOpenChange={onOpenChange}>
                <DrawerContent title={title} description={description} art={art}>
                    <div className='flex flex-col gap-4'>{children}</div>
                </DrawerContent>
            </Drawer>
        );
    }

    return (
        <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Backdrop className='fixed inset-0 z-50 bg-black/60 backdrop-blur-xs data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0' />
                <DialogPrimitive.Popup className='fixed top-1/2 left-1/2 z-50 flex w-sm -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3 rounded-[2.5rem] bg-card p-6 text-center duration-300 ease-out data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0'>
                    {art}
                    <DialogPrimitive.Title className='font-heading text-2xl font-semibold'>
                        {title}
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className='text-muted-foreground'>
                        {description}
                    </DialogPrimitive.Description>
                    <div className='mt-2 flex w-full flex-col gap-4'>{children}</div>
                </DialogPrimitive.Popup>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
};
