// Whether a scanned text is the QR of the printed book.
export const isBookQr = text => {
    try {
        const { hostname, pathname, searchParams } = new URL(text);
        return (
            hostname === 'purrdoku.axolote.me' &&
            pathname === '/qr' &&
            searchParams.get('t') === 'b1'
        );
    } catch {
        return false;
    }
};
