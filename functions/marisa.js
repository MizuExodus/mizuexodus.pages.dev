import { serveRandomImage } from '../lib/random-image.js';

export function onRequestGet() {
    return serveRandomImage('marisa');
}
