import { CATS } from '@/constants/cats';

const RANDOM_NAMES =
    'Bigotes Canela Pelusa Nube Frijol Galleta Luna Sushi Tofu Miso Kiwi Churro Pistache Olivia Simón Lola Coco Menta Pepita Ramen Bombón Chai Nachos Pompón Tigre Lenteja Mora Queso Bolita Maple'.split(
        ' ',
    );

export const NAME_LIMIT = 16;

const pick = list => list[Math.floor(Math.random() * list.length)];

export const isUnlocked = (album, cat) => Boolean(cat.starter || album.unlocked[cat.id]);

export const foundCats = album => CATS.filter(cat => isUnlocked(album, cat));

export const nameOf = (album, cat) => (!cat.fixed && album.names[cat.id]) || cat.name;

export const lockedCats = album => CATS.filter(cat => !isUnlocked(album, cat));

export const randomName = current => pick(RANDOM_NAMES.filter(name => name !== current));

// Who shows up behind a correct cat of the daily level: each found cat and, while today's new one
// is still out there, one more ticket for it. The more cats in the album, the rarer a new one.
export const drawCat = (album, canFind) => {
    const found = foundCats(album);
    const locked = lockedCats(album);
    const ticket = Math.floor(Math.random() * (found.length + (canFind && locked.length ? 1 : 0)));

    return ticket < found.length
        ? { cat: found[ticket], isNew: false }
        : { cat: pick(locked), isNew: true };
};
