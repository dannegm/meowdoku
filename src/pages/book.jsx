import { DownloadSimpleIcon, ShoppingCartIcon } from '@phosphor-icons/react';

import { PageHeader } from '@/components/layout/page-header';
import { BOOK } from '@/constants/book';
import { useSettings } from '@/hooks/use-settings';
import { Button } from '@/ui/button';

export const BookPage = () => {
    const [bookOwner] = useSettings('bookOwner', false);

    return (
        <main className='mx-auto flex max-w-lg flex-col gap-6 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-10'>
            <PageHeader title='El libro' />

            {/* A capture of the printed cover, written by `pnpm book`. */}
            <img
                data-block='BookCover'
                src='/credits/cover.png'
                alt='Portada de Purrdoku: un tablero a medio resolver con Pan y Haku'
                className='mx-auto aspect-square w-full max-w-sm rounded-3xl'
            />

            <p className='text-center text-pretty text-muted-foreground'>
                100 acertijos de 5×5 a 15×15 para resolver con lápiz,
                <br />
                con Pan y Haku.
            </p>

            <div className='flex flex-col gap-2'>
                <Button
                    render={
                        <a
                            href={bookOwner ? BOOK.fullUrl : BOOK.sampleUrl}
                            download={bookOwner ? 'purrdoku.pdf' : 'purrdoku-muestra.pdf'}
                        />
                    }
                    nativeButton={false}
                >
                    <DownloadSimpleIcon weight='bold' />
                    {bookOwner && 'Descargar libro digital'}
                    {!bookOwner && 'Descargar muestra'}
                </Button>

                {BOOK.amazonUrl && (
                    <Button
                        variant='secondary'
                        render={<a href={BOOK.amazonUrl} target='_blank' rel='noreferrer' />}
                        nativeButton={false}
                    >
                        <ShoppingCartIcon weight='fill' />
                        Comprar en Amazon
                    </Button>
                )}

                {!BOOK.amazonUrl && (
                    <Button variant='secondary' disabled>
                        <ShoppingCartIcon weight='fill' />
                        Pronto en Amazon
                    </Button>
                )}
            </div>
        </main>
    );
};
