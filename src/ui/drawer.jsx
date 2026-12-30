import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer';

export const Drawer = DrawerPrimitive.Root;
export const DrawerTrigger = DrawerPrimitive.Trigger;

export const DrawerContent = ({ title, children }) => (
    <DrawerPrimitive.Portal>
        <DrawerPrimitive.Backdrop className='fixed inset-0 z-50 bg-black/60 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0' />
        <DrawerPrimitive.Viewport className='fixed inset-0 z-50 flex items-end'>
            <DrawerPrimitive.Popup className='w-full translate-y-(--drawer-swipe-movement-y) rounded-t-[2.5rem] bg-card p-6 pb-[max(2rem,env(safe-area-inset-bottom))] outline-none transition-transform duration-300 ease-out data-ending-style:translate-y-full data-starting-style:translate-y-full data-swiping:duration-0'>
                <div className='mx-auto mb-4 h-1.5 w-12 rounded-full bg-muted' />
                <DrawerPrimitive.Title className='mb-3 text-center font-heading text-xl font-semibold'>
                    {title}
                </DrawerPrimitive.Title>
                <DrawerPrimitive.Content>{children}</DrawerPrimitive.Content>
            </DrawerPrimitive.Popup>
        </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
);
