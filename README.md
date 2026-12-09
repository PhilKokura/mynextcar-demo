# MyNextCar
A product exploration for comparing vehicle search scenarios and making more informed purchase decisions.

## Product challenge
Searching for a car across several marketplaces creates duplicated work. Changing a filter can also mean losing the context of an alternative search.

## Product approach
- Reusable search scenarios with inherited filters and explicit overrides.
- A canonical vehicle model separated from marketplace offers.
- Favourites, hidden vehicles, market changes and weighted comparisons.
- Configurable fuel-cost estimates.

## Run locally
Requires Node.js 20.9 or later.

```sh
npm install
npm test
npm run dev
```

Open http://localhost:3000. The interface uses German UI copy and a synthetic dataset containing 90 vehicles and 120 listings. The domain tests cover scenario inheritance, filtering, market changes and ranking.

Built with Next.js, React and JavaScript. Independent proof of concept by Philipp Herrler.

[Product portfolio](https://www.philippherrler.com)
