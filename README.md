# Cinema

A cinema website: choose a film, take a seat, see the view from it and buy a ticket.

![Choosing seats: the screen turns to show the view from the chosen seat](docs/seats.jpg)

## Pages

- **Playbill:** films for the next 14 days, with filters by cinema and genre. Every time leads straight to the seats.
- **Film:** the trailer on the big screen, details, photos and sessions with free seats, language and subtitles.
- **Ticket:** seven regular rows and two VIP rows. The screen turns to show the view from each seat, and the ticket fills itself in. "Best seats for" finds up to four free seats together, closest to the middle.
- **Market:** snacks in several sizes and an order you collect by barcode. Popcorn with cola is 1€ cheaper.
- **Tickets:** everything you bought, with Code 39 barcodes. A returned ticket can be restored.
- **About us:** tap the popcorn.

![The playbill with the SALE screen and films as paper tickets](docs/playbill.jpg)

## On a phone

![Four phone screens: the playbill, the seats, the purchased tickets and the market](docs/phone.jpg)

- The menu sits at the bottom, and dialogs slide up from there. Swipe a sheet down to close it.
- The hall is wider than the screen: swipe it, or use the small map to jump to another part.
- Add the site to the home screen and it opens like an app. Tickets work without the internet.

This is a demo: nothing is charged, and tickets are kept only in your browser.

## How it works

React, TypeScript, React Router and Vite, without a UI library.

- The schedule and taken seats are generated from the film, day and time, so they are the same for everyone and need no server. See `src/data/schedule.ts`.
- Days and times are counted in Tallinn, wherever the visitor is. Sessions that have started cannot be bought.
- The hall works from the keyboard: Tab goes to a seat, arrows move between seats, Space chooses one.
- `src/sw.js` keeps the pages, pictures and fonts for offline use. The build gives it the list of files, see `vite.config.ts`.
- The screen plays a short silent clip. The full trailer is loaded only when someone opens it.
- The posters and snacks are vector illustrations drawn for this project.

## Run it

You need Node.js 22.18 or newer.

```bash
npm install
npm run dev
```

`npm test` checks the schedule, seats, prices and barcodes. `npm run build` checks the types and builds the site into `dist`.
