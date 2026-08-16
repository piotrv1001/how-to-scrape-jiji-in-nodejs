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
