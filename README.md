# How to Scrape Jiji in Node.js

This repository shows how to scrape [Jiji](https://jiji.ng) — Africa's largest online classifieds marketplace — using Node.js and the [Jiji Listings Scraper](https://apify.com/piotrv1001/jiji-listings-scraper) on Apify. One input field switches between **five country marketplaces**: Nigeria, Kenya, Ghana, Tanzania, and Uganda.

Instead of building a scraper from scratch — and, more to the point, instead of sourcing residential proxies in five African countries — this example calls a ready-made Apify actor and processes the structured results.

![Jiji scraper results](./jiji_results.png)

## What this example does

- Calls the `piotrv1001/jiji-listings-scraper` actor on Apify
- Scrapes the Lagos car market within a price band
- Waits for the actor run to finish
- Fetches all items from the run's default dataset
- Prints each listing to the console

## Prerequisites

- [Node.js](https://nodejs.org) 18 or newer
- An [Apify account](https://console.apify.com/sign-up) (free tier works)
- Your Apify API token — find it in [Apify Console → Settings → API & Integrations](https://console.apify.com/account/integrations)

## Installation

```bash
npm install
```

## Environment setup

Copy the example env file and add your token:

```bash
cp .env.example .env
```

Then open `.env` and replace `your_apify_token_here` with your real Apify API token.

## Usage

```bash
npm start
```

You should see the run start, a link to the dataset in Apify Console, and the scraped listings logged to your terminal.

## Code example

```js
import { ApifyClient } from 'apify-client';
import 'dotenv/config';

// Initialize the ApifyClient with your Apify API token
// Set APIFY_TOKEN in your .env file (copy .env.example to get started)
const client = new ApifyClient({
    token: process.env.APIFY_TOKEN,
});

// Prepare Actor input
// `country` picks the marketplace (ng, ke, gh, tz, ug) and the proxy region is
// matched automatically. Set `scrapeItemDetails` to true for view counts,
// favorite counts, posting dates and seller contacts (one extra request each).
const input = {
    "country": "ng",
    "categorySlug": "cars",
    "regionSlug": "lagos",
    "priceMin": 5000000,
    "priceMax": 50000000,
    "maxItems": 50,
    "scrapeItemDetails": false,
    "proxyConfiguration": {
        "useApifyProxy": true,
        "apifyProxyGroups": [
            "RESIDENTIAL"
        ]
    }
};

// Run the Actor and wait for it to finish
const run = await client.actor("piotrv1001/jiji-listings-scraper").call(input);

// Fetch and print Actor results from the run's dataset (if any)
console.log('Results from dataset');
console.log(`💾 Check your data here: https://console.apify.com/storage/datasets/${run.defaultDatasetId}`);
const { items } = await client.dataset(run.defaultDatasetId).listItems();
items.forEach((item) => {
    console.dir(item);
});

// 📚 Want to learn more 📖? Go to → https://docs.apify.com/api/client/js/docs
```

## Input options

| Field | Type | Description |
|---|---|---|
| `country` | string | Marketplace to scrape: `ng` (Nigeria), `ke` (Kenya), `gh` (Ghana), `tz` (Tanzania), `ug` (Uganda). Default `ng`. |
| `categorySlug` | string | Category slug from the site URL, e.g. `cars` or `computers-and-laptops`. A full category URL works too. Empty = all categories. |
| `searchQuery` | string | Keyword search, e.g. `macbook pro`. Combine with a category to search within it. |
| `regionSlug` | string | Region filter, e.g. `lagos` or `abuja`, using the slug as it appears in site URLs. |
| `priceMin` / `priceMax` | integer | Price band filter, in local currency. |
| `maxItems` | integer | Maximum listings to scrape. Default `50`. |
| `scrapeItemDetails` | boolean | Fetch full details per listing: description, view/favorite counts, posting dates, seller profile and phone. Default `false`. |
| `proxyConfiguration` | object | Country-matched residential proxies. Required for this target and configured by default. |

### Two things worth knowing

- **Proxies are not optional.** Jiji's country sites need residential IPs in that same country — Nigerian IPs for jiji.ng, Kenyan for jiji.co.ke. The actor matches the proxy region to your `country` automatically, which is the main reason to use it rather than rolling your own.
- **A single category query tops out around 24,000 listings.** To cover a large category fully, split runs by `regionSlug` or by price band — each narrower query gets its own budget.

## Example output

A trimmed example response is in [`sample-output.json`](./sample-output.json). Listing-mode records include:

- `id`, `title`, `description`, `url`, `country`
- `price`, `priceText` (numeric value plus the local-currency string)
- `region`, `regionParent`, `regionText`, `category`, `categorySlug`
- `attributes` (category-specific key/value map), `image`, `imagesCount`, `isVerifiedSeller`

With `scrapeItemDetails: true`, each record also carries:

- `viewsCount`, `favoritesCount` — demand signals
- `dateCreated`, `dateModerated` — exact posting timestamps
- `phone` — the seller's number when publicly published
- `seller` — name, shop URL, `advertsCount`, `feedbackCount`, `memberSince`, `labels`, `responseTime`

Two notes on modelling the output:

- **`attributes` is category-dependent.** Cars return mileage and transmission; laptops return RAM and storage. Model it as a map, not as fixed columns.
- **`viewsCount` is only meaningful with `dateCreated`.** Views divided by listing age gives a demand *rate*, which is comparable across listings in a way raw counts are not.

## Use cases

- **Demand measurement** — views per day per listing, derived from `viewsCount` and `dateCreated`, is a real demand index for markets that publish almost no commerce data
- **Price intelligence** — track vehicle, electronics, and property prices across five African markets
- **Dealer lead generation** — `seller.advertsCount` separates professional dealers from one-off private sellers
- **Cross-border arbitrage** — compare the same category across Nigeria, Kenya, Ghana, Tanzania, and Uganda
- **Market entry sizing** — listing volume, price distribution, and seller concentration in a single sweep

## A note on seller phone numbers

`phone` and the `seller` object are personal data. Collecting and processing them engages Nigeria's Data Protection Act 2023, Kenya's Data Protection Act 2019, and equivalent laws in Ghana, Tanzania, and Uganda. Make sure you have a lawful basis before building an outreach pipeline on these fields, filter toward commercial sellers rather than private individuals, and honor deletion requests.

## Try the actor on Apify

**[Open the Jiji Listings Scraper on Apify](https://apify.com/piotrv1001/jiji-listings-scraper)**

## Related resources

- Full guide: [How to scrape Jiji listings](https://www.falconscrape.com/blog/how-to-scrape-jiji-listings)

## License

MIT
