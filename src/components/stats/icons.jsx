import {
    AndroidLogoIcon,
    AppleLogoIcon,
    BookOpenIcon,
    CompassIcon,
    CursorClickIcon,
    DesktopIcon,
    DeviceMobileIcon,
    FacebookLogoIcon,
    GlobeIcon,
    GoogleChromeLogoIcon,
    InstagramLogoIcon,
    LinkIcon,
    LinuxLogoIcon,
    TiktokLogoIcon,
    WindowsLogoIcon,
} from '@phosphor-icons/react';

import { cn } from '@/helpers/utils';

// Icons of the values api/visit.js records; the rest get a globe.
const BROWSERS = {
    Chrome: GoogleChromeLogoIcon,
    Safari: CompassIcon,
    Instagram: InstagramLogoIcon,
    Facebook: FacebookLogoIcon,
    TikTok: TiktokLogoIcon,
};
const SYSTEMS = {
    iOS: AppleLogoIcon,
    macOS: AppleLogoIcon,
    Android: AndroidLogoIcon,
    Windows: WindowsLogoIcon,
    Linux: LinuxLogoIcon,
};
const CODES = { b1: BookOpenIcon, ig: InstagramLogoIcon, direct: CursorClickIcon };

const countries = new Intl.DisplayNames('es-MX', { type: 'region' });
const isCountry = code => /^[A-Z]{2}$/.test(code ?? '');

export const countryName = code => (isCountry(code) ? countries.of(code) : code);

export const Flag = ({ code, className }) => {
    if (!isCountry(code)) return <GlobeIcon className={cn('size-4 shrink-0', className)} />;

    return (
        <img
            src={`https://flagicons.lipis.dev/flags/1x1/${code.toLowerCase()}.svg`}
            alt={countryName(code)}
            title={countryName(code)}
            className={cn('size-4 shrink-0 rounded-full', className)}
        />
    );
};

const iconFor = (map, fallback) => {
    const Named = ({ name, className }) => {
        const Icon = map[name] ?? fallback;
        return <Icon weight='fill' className={cn('size-4 shrink-0', className)} />;
    };
    return Named;
};

export const BrowserIcon = iconFor(BROWSERS, GlobeIcon);
export const SystemIcon = iconFor(SYSTEMS, GlobeIcon);
export const CodeIcon = iconFor(CODES, LinkIcon);
export const DeviceIcon = iconFor({ mobile: DeviceMobileIcon, desktop: DesktopIcon }, DesktopIcon);
