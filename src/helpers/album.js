import { CATS } from '@/constants/cats';
import { defaultSettings } from '@/constants/default-settings';
import { dateKey } from '@/helpers/daily';
import { isAngel } from '@/helpers/party';
import { settings } from '@/services/settings';

const RANDOM_NAMES =
    'Bigotes Canela Pelusa Nube Frijol Galleta Luna Sushi Tofu Miso Kiwi Churro Pistache Olivia Simón Lola Coco Menta Pepita Ramen Bombón Chai Nachos Pompón Tigre Lenteja Mora Queso Bolita Maple'.split(
        ' ',
    );

export const NAME_LIMIT = 16;

const pick = list => list[Math.floor(Math.random() * list.length)];

export const isUnlocked = (album, cat) => Boolean(cat.starter || album.unlocked[cat.id]);

export const foundCats = album => CATS.filter(cat => isUnlocked(album, cat));

export const numberOf = cat => CATS.indexOf(cat) + 1;

export const nameOf = (album, cat) => (!cat.fixed && album.names[cat.id]) || cat.name;

export const lockedCats = album => CATS.filter(cat => !isUnlocked(album, cat));

export const randomName = current => pick(RANDOM_NAMES.filter(name => name !== current));

// Who shows up behind a correct cat of the daily level: one ticket for each found cat and `tickets`
// for a new one (0 once today's is found). The more cats in the album, the rarer a new one.
export const drawCat = (album, tickets) => {
    const found = foundCats(album);
    const locked = lockedCats(album);
    const ticket = Math.floor(Math.random() * (found.length + (locked.length ? tickets : 0)));

    return ticket < found.length
        ? { cat: found[ticket], isNew: false }
        : { cat: pick(locked), isNew: true };
};

// On its angel day a cat joins the album by itself, if it hadn't yet.
export const unlockAngels = () => {
    const album = settings.get('album', defaultSettings.album);
    CATS.filter(cat => isAngel(cat) && !isUnlocked(album, cat)).forEach(cat =>
        settings.set(`album.unlocked.${cat.id}`, dateKey()),
    );
};
