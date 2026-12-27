export interface Film {
    id: string;
    title: string;
    genres: string[];
    director: string;
    minutes: number;
    cast: string;
    rating: number;
    age: string;
    art: string;
    /** Два фрагмента рисунка для галереи: точка, на которую смотрим, в процентах. */
    details: [x: number, y: number][];
    /** Язык и субтитры: сеансы чередуются. */
    versions: [language: string, subtitles: string][];
    trailer?: string;
    /** Несколько секунд без звука для экрана зала: весь трейлер ради фона не качаем. */
    loop?: string;
}

export const FILMS: Film[] = [
    {
        id: 'john-wick-4',
        title: 'John Wick 4',
        genres: ['Action', 'Crime', 'Thriller'],
        director: 'Chad Stahelski',
        minutes: 169,
        cast: 'Keanu Reeves, Laurence Fishburne, Hiroyuki Sanada, Donnie Yen, Lance Reddick',
        rating: 8,
        age: '14+',
        art: new URL('../assets/art/john-wick-4.svg', import.meta.url).href,
        details: [[50, 62], [16, 46]],
        versions: [['English', 'Estonian'], ['English', 'None']],
        trailer: '/video/john-wick-4.mp4',
        loop: '/video/john-wick-4-loop.mp4',
    },
    {
        id: 'guardians-3',
        title: 'Guardians of the Galaxy Vol. 3',
        genres: ['Action', 'Fantasy'],
        director: 'James Gunn',
        minutes: 150,
        cast: 'Chris Pratt, Zoe Saldaña, Dave Bautista, Karen Gillan, Pom Klementieff',
        rating: 8,
        age: '12+',
        art: new URL('../assets/art/guardians-3.svg', import.meta.url).href,
        details: [[52, 50], [92, 18]],
        versions: [['English', 'Estonian'], ['English', 'None'], ['Estonian', 'None']],
    },
    {
        id: 'super-mario',
        title: 'Super Mario Bros. The Movie',
        genres: ['Animation', 'Action', 'Adventure'],
        director: 'Aaron Horvath, Michael Jelenic',
        minutes: 92,
        cast: 'Chris Pratt, Anya Taylor-Joy, Charlie Day, Jack Black, Keegan-Michael Key',
        rating: 7,
        age: '6+',
        art: new URL('../assets/art/super-mario.svg', import.meta.url).href,
        details: [[34, 36], [70, 78]],
        versions: [['Estonian', 'None'], ['English', 'Estonian']],
    },
    {
        id: 'suzume',
        title: 'Suzume no Tojimari',
        genres: ['Anime', 'Action', 'Adventure'],
        director: 'Makoto Shinkai',
        minutes: 122,
        cast: 'Nanoka Hara, Hokuto Matsumura, Eri Fukatsu, Shota Sometani, Sairi Ito',
        rating: 8,
        age: '12+',
        art: new URL('../assets/art/suzume.svg', import.meta.url).href,
        details: [[50, 52], [74, 84]],
        versions: [['Japanese', 'English'], ['Japanese', 'Estonian']],
    },
];

export const GENRES = [...new Set(FILMS.flatMap(film => film.genres))].sort();
export const filmById = (id: string | undefined) => FILMS.find(film => film.id === id);
