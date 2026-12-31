// Each personality shows as a label in the album and picks which gestures its cats make there
// (drawn by CatIcon). Repeating a gesture makes it more likely.
export const PERSONALITIES = {
    grumpy: {
        label: 'Gruñón',
        gestures: ['glare', 'glare', 'turn-left', 'turn-right', 'ears'],
    },
    playful: {
        label: 'Travieso',
        gestures: ['tongue', 'wink', 'tilt-left', 'tilt-right', 'look-left', 'look-right', 'ears'],
    },
    sleepy: { label: 'Dormilón', gestures: ['sleep', 'sleep', 'yawn', 'yawn', 'tilt-left'] },
    curious: {
        label: 'Curioso',
        gestures: ['look-left', 'look-right', 'turn-left', 'turn-right', 'tilt-right', 'ears'],
    },
    foodie: { label: 'Comelón', gestures: ['tongue', 'tongue', 'look-left', 'look-right', 'yawn'] },
    calm: { label: 'Tranquilo', gestures: ['purr', 'purr', 'look-right', 'tilt-left', 'yawn'] },
    flirty: { label: 'Coqueto', gestures: ['wink', 'wink', 'purr', 'tilt-right', 'tongue'] },
    shy: { label: 'Tímido', gestures: ['turn-left', 'turn-right', 'purr', 'ears', 'look-left'] },
};
