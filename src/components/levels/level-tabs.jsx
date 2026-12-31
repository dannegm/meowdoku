import { BookOpenIcon } from '@phosphor-icons/react';

import { CatShape } from '@/components/cat-shape';
import { cn } from '@/helpers/utils';

const TABS = [
    { value: 'app', label: 'Básicos', icon: CatShape },
    { value: 'book', label: 'Del libro', icon: BookOpenIcon },
];

export const LevelTabs = ({ value, onChange }) => (
    <div data-block='LevelTabs' role='tablist' className='flex gap-1 rounded-2xl bg-card p-1'>
        {TABS.map(({ value: tab, label, icon: Icon }) => (
            <button
                key={tab}
                type='button'
                role='tab'
                aria-selected={value === tab}
                onClick={() => onChange(tab)}
                className={cn(
                    'flex h-11 flex-1 items-center justify-center gap-2 rounded-xl font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    {
                        'bg-brand text-brand-foreground': value === tab,
                        'text-muted-foreground': value !== tab,
                    },
                )}
            >
                <Icon weight='fill' className='size-5' />
                {label}
            </button>
        ))}
    </div>
);
