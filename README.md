# Cinema

A cinema website: choose a film, take a seat, see the view from it and buy a ticket.

![Choosing seats: the screen turns to show the view from the chosen seat](docs/seats.jpg)

## Pages

- **Playbill:** films for the next 14 days, with filters by cinema and genre. Every time leads straight to the seats.
- **Film:** the trailer behind the title, details, photos and sessions with free seats, language and subtitles.
- **Ticket:** seven rows of armchairs and two rows of VIP sofas. The screen turns to show the view from each seat, the ticket fills itself in, and its stub tears off when you buy. Up to six seats at once.
- **Market:** snacks in several sizes and an order you collect by barcode. Popcorn with cola is 1€ cheaper.
- **My tickets:** everything you bought, with Code 39 barcodes. A ticket can be returned.
- **About us:** tap the popcorn.

![The playbill with the SALE banner and film cards](docs/playbill.jpg)

This is a demo: nothing is charged, and tickets are kept only in your browser.

## How it works

React, TypeScript, React Router and Vite, without a UI library.

- The schedule and taken seats are generated from the film, day and time, so they are the same for everyone and need no server. See `src/data/schedule.ts`.
- Days and times are counted in Tallinn, wherever the visitor is. Sessions that have started cannot be bought.
- The hall works from the keyboard: Tab goes to a seat, arrows move between seats, Space chooses one.
- The posters are vector illustrations drawn for this project.

## Run it

You need Node.js 22.18 or newer.

```bash
npm install
npm run dev
```

`npm test` checks the schedule, seats, prices and barcodes. `npm run build` checks the types and builds the site into `dist`.
