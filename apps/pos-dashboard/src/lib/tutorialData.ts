// The spoken tutorial: words, pictures, voice files and what each sentence lights up.
// The pictures use sample data. Files are in the "tutorial" folder of the GitHub code repository.
import type { Step } from '../components/TutorialPlayer';

export const TUTORIAL_MEDIA = 'https://cdn.jsdelivr.net/gh/HisExcellencyz/zite-vape-pos-code@80d9ba923fe49c442d6937b9514a52cca25e2bb2/tutorial/sayari/';
export const STEPS: Step[] = [
 {
  "id": "welcome",
  "title": "Getting started",
  "web": {
   "audio": "web-welcome-9a6bc213.mp3",
   "seconds": 21.97,
   "beats": [
    {
     "at": 0.25,
     "say": "Welcome to Sayari Matunda. This short tutorial shows you how to sell, buy and count your stock.",
     "img": "web-6fc7f7556e.webp"
    },
    {
     "at": 6.91,
     "say": "This panel on the left is the menu. Click a name to open that page.",
     "img": "web-6fc7f7556e.webp",
     "spot": [ 0.16, 19.87, 20.23, 64.74]
    },
    {
     "at": 11.67,
     "say": "Click Collapse menu to see icons only. This gives you more space, and the logo becomes the small one.",
     "img": "web-6fc7f7556e.webp",
     "spot": [ 0.55, 14.08, 18.91, 6.05]
    },
    {
     "at": 18.57,
     "say": "Click the same button again to bring back the names.",
     "img": "web-311b46c0fb.webp",
     "spot": [ 0.55, 9.87, 4.53, 6.05]
    }
   ]
  },
  "phone": {
   "audio": "phone-welcome-9441cf82.mp3",
   "seconds": 22.09,
   "beats": [
    {
     "at": 0.25,
     "say": "Welcome to Sayari Matunda. This short tutorial shows you how to sell, buy and count your stock.",
     "img": "phone-c3a6d1bfd3.webp"
    },
    {
     "at": 6.91,
     "say": "The main pages are at the bottom of the screen. Tap an icon to open its page.",
     "img": "phone-c3a6d1bfd3.webp",
     "spot": [ 0.51, 91.03, 98.97, 8.72]
    },
    {
     "at": 12.25,
     "say": "Tap More to find everything else, such as Stock Take, Customers and Reports.",
     "img": "phone-c3a6d1bfd3.webp",
     "spot": [ 78.31, 91.67, 20.92, 8.08]
    },
    {
     "at": 17.38,
     "say": "Tap any of these to open it. The Tutorial is always the last one.",
     "img": "phone-de4aa99bda.webp",
     "spot": [ 0.51, 55.9, 98.97, 43.85]
    }
   ]
  }
 },
 {
  "id": "dashboard",
  "title": "Dashboard",
  "area": "dashboard",
  "web": {
   "audio": "web-dashboard-be7774b2.mp3",
   "seconds": 16.52,
   "beats": [
    {
     "at": 0.25,
     "say": "The Dashboard shows how the business is doing. The green tile is your net profit: sales, minus what the produce cost you, minus spoilage.",
     "img": "web-775f3e3784.webp",
     "spot": [ 21.48, 19.61, 15.03, 18.95]
    },
    {
     "at": 9.54,
     "say": "Click Today, 7 days or 30 days to change the period.",
     "img": "web-775f3e3784.webp",
     "spot": [ 21.48, 13.29, 22.07, 5.53]
    },
    {
     "at": 13.66,
     "say": "Low-Stock Alerts shows what to buy soon.",
     "img": "web-775f3e3784.webp",
     "spot": [ 60.55, 40.39, 37.97, 44.21]
    }
   ]
  },
  "phone": {
   "audio": "phone-dashboard-da42cd1d.mp3",
   "seconds": 16.53,
   "beats": [
    {
     "at": 0.25,
     "say": "The Dashboard shows how the business is doing. The green tile is your net profit: sales, minus what the produce cost you, minus spoilage.",
     "img": "phone-f1711c5043.webp",
     "spot": [ 1.79, 23.72, 96.41, 15.96]
    },
    {
     "at": 9.54,
     "say": "Tap Today, 7 days or 30 days to change the period.",
     "img": "phone-f1711c5043.webp",
     "spot": [ 1.79, 17.56, 96.41, 5.38]
    },
    {
     "at": 13.67,
     "say": "Low-Stock Alerts shows what to buy soon.",
     "img": "phone-a5e531c845.webp",
     "spot": [ 1.79, 44.87, 96.41, 22.69]
    }
   ]
  }
 },
 {
  "id": "sell",
  "title": "Making a sale",
  "area": "pos",
  "web": {
   "audio": "web-sell-80a30891.mp3",
   "seconds": 38.24,
   "beats": [
    {
     "at": 0.25,
     "say": "To make a sale, open Point of Sale. Then click the product the customer wants.",
     "img": "web-6fc7f7556e.webp",
     "spot": [ 56.88, 27.76, 11.64, 24.65]
    },
    {
     "at": 5.65,
     "say": "Choose the quantity: a quarter, a half, one, or type your own. Then click how it is sold, such as a kilo or a crate.",
     "img": "web-f99d951533.webp",
     "spot": [ 21.48, 72.5, 47.03, 26.05]
    },
    {
     "at": 13.6,
     "say": "The item goes into Current Sale, on the right. Use plus and minus to change the quantity.",
     "img": "web-747a9a9e15.webp",
     "spot": [ 71.25, 21.84, 25.62, 6.05]
    },
    {
     "at": 19.8,
     "say": "Choose how the customer pays: Cash, Mobile or Store Credit. For Store Credit, choose the customer first.",
     "img": "web-747a9a9e15.webp",
     "spot": [ 71.25, 30.92, 25.62, 11.32]
    },
    {
     "at": 26.99,
     "say": "For a delivery, switch this on and add the fee and the rider.",
     "img": "web-747a9a9e15.webp",
     "spot": [ 72.27, 44.74, 23.59, 3.95]
    },
    {
     "at": 30.87,
     "say": "Then click Complete Sale. The stock goes down by itself.",
     "img": "web-747a9a9e15.webp",
     "spot": [ 71.25, 59.61, 25.62, 7.11]
    },
    {
     "at": 34.99,
     "say": "You can print the receipt here, or start a new sale.",
     "img": "web-8973c8615c.webp",
     "spot": [ 34.61, 23.42, 30.78, 53.16]
    }
   ]
  },
  "phone": {
   "audio": "phone-sell-945aa6b3.mp3",
   "seconds": 37.35,
   "beats": [
    {
     "at": 0.25,
     "say": "To make a sale, tap Sell at the bottom. Then tap the product the customer wants.",
     "img": "phone-c3a6d1bfd3.webp",
     "spot": [ 50.26, 56.62, 47.95, 24.7]
    },
    {
     "at": 5.63,
     "say": "Choose the quantity: a quarter, a half, one, or type your own. Then tap how it is sold, such as a kilo or a crate.",
     "img": "phone-9f2082203b.webp",
     "spot": [ 0.51, 75.26, 98.97, 24.49]
    },
    {
     "at": 13.58,
     "say": "Tap View sale to see the items. Use plus and minus to change the quantity.",
     "img": "phone-c2a3291f44.webp",
     "spot": [ 4.1, 54.23, 91.79, 5.9]
    },
    {
     "at": 18.93,
     "say": "Choose how the customer pays: Cash, Mobile or Store Credit. For Store Credit, choose the customer first.",
     "img": "phone-c2a3291f44.webp",
     "spot": [ 4.1, 63.08, 91.79, 11.03]
    },
    {
     "at": 26.12,
     "say": "For a delivery, switch this on and add the fee and the rider.",
     "img": "phone-c2a3291f44.webp",
     "spot": [ 7.44, 76.54, 85.13, 3.85]
    },
    {
     "at": 30,
     "say": "Then tap Complete Sale. The stock goes down by itself.",
     "img": "phone-c2a3291f44.webp",
     "spot": [ 4.1, 91.03, 91.79, 6.92]
    },
    {
     "at": 34.1,
     "say": "You can print the receipt here, or start a new sale.",
     "img": "phone-51b094dba4.webp",
     "spot": [ 0.51, 24.1, 98.97, 51.79]
    }
   ]
  }
 },
 {
  "id": "products",
  "title": "Products and units",
  "area": "inventory",
  "web": {
   "audio": "web-products-b3af85c9.mp3",
   "seconds": 38.15,
   "beats": [
    {
     "at": 0.25,
     "say": "Inventory lists every product, with its stock and its cost. An orange label means the stock is running low.",
     "img": "web-705f1f0776.webp",
     "spot": [ 21.56, 20.53, 76.88, 43.49]
    },
    {
     "at": 7.81,
     "say": "To add a new product, click Add Product.",
     "img": "web-705f1f0776.webp",
     "spot": [ 87.44, 4.87, 11.07, 6.58]
    },
    {
     "at": 10.88,
     "say": "Type the product name, choose the category, and set the level at which you want a low stock warning.",
     "img": "web-cea029f6b2.webp",
     "spot": [ 25.31, 24.13, 49.38, 19.34]
    },
    {
     "at": 17.35,
     "say": "Now set the units. Only the primary unit is needed, for example the kilo. You can add a second unit, such as a crate, and a third, such as a sack. Say how many kilos each one holds, and its price.",
     "img": "web-cea029f6b2.webp",
     "spot": [ 26.33, 53.34, 47.34, 38.68]
    },
    {
     "at": 31.03,
     "say": "Click any product to see its batches. Each batch keeps its own cost price, and the oldest batch sells first.",
     "img": "web-245670d4bb.webp",
     "spot": [ 61.56, 31.24, 36.95, 20.53]
    }
   ]
  },
  "phone": {
   "audio": "phone-products-73572586.mp3",
   "seconds": 37.55,
   "beats": [
    {
     "at": 0.25,
     "say": "Inventory lists every product, with its stock and its cost. An orange label means the stock is running low.",
     "img": "phone-7284623186.webp",
     "spot": [ 2.05, 39.23, 95.9, 47.95]
    },
    {
     "at": 7.81,
     "say": "To add a new product, tap Add.",
     "img": "phone-0ce4f3813b.webp",
     "spot": [ 49.49, 17.05, 15.9, 7.44]
    },
    {
     "at": 10.19,
     "say": "Type the product name, choose the category, and set the level at which you want a low stock warning.",
     "img": "phone-000cc94054.webp",
     "spot": [ 5.13, 22.59, 89.74, 38.33]
    },
    {
     "at": 16.66,
     "say": "Now set the units. Only the primary unit is needed, for example the kilo. You can add a second unit, such as a crate, and a third, such as a sack. Say how many kilos each one holds, and its price.",
     "img": "phone-2a43556e57.webp",
     "spot": [ 8.46, 62.33, 83.08, 37.41]
    },
    {
     "at": 30.34,
     "say": "Tap any product to see its batches. Each batch keeps its own cost price, and the oldest batch sells first.",
     "img": "phone-87297d5242.webp",
     "spot": [ 5.13, 76.51, 90, 20]
    }
   ]
  }
 },
 {
  "id": "buy",
  "title": "Buying stock",
  "area": "purchases",
  "web": {
   "audio": "web-buy-75514896.mp3",
   "seconds": 25.02,
   "beats": [
    {
     "at": 0.25,
     "say": "When you buy stock, open Purchases and click New Purchase.",
     "img": "web-da42e3b0ce.webp",
     "spot": [ 86.56, 4.87, 11.95, 6.58]
    },
    {
     "at": 4.41,
     "say": "Type the supplier. Then choose the product, the quantity and the unit.",
     "img": "web-f0cb7a59d8.webp",
     "spot": [ 25.31, 26.97, 48.36, 27.37]
    },
    {
     "at": 9.01,
     "say": "Enter the cost price you paid this time. If the price has changed, the app keeps this stock as a separate batch with its own cost.",
     "img": "web-25de099ef3.webp",
     "spot": [ 57.79, 44.61, 15.89, 9.74]
    },
    {
     "at": 17.26,
     "say": "Click Save purchase. The rest of the team is told. The stock goes up only after someone else confirms that it arrived.",
     "img": "web-25de099ef3.webp",
     "spot": [ 61.7, 76.58, 12.99, 7.11]
    }
   ]
  },
  "phone": {
   "audio": "phone-buy-a0f8ee89.mp3",
   "seconds": 24.8,
   "beats": [
    {
     "at": 0.25,
     "say": "When you buy stock, tap Purchases at the bottom, then tap New.",
     "img": "phone-92f88585b4.webp",
     "spot": [ 17.18, 17.05, 15.9, 7.44]
    },
    {
     "at": 4.31,
     "say": "Type the supplier. Then choose the product, the quantity and the unit.",
     "img": "phone-33dc9eee4f.webp",
     "spot": [ 5.13, 28.85, 86.41, 26.67]
    },
    {
     "at": 8.91,
     "say": "Enter the cost price you paid this time. If the price has changed, the app keeps this stock as a separate batch with its own cost.",
     "img": "phone-2f0bb3db11.webp",
     "spot": [ 63.5, 46.03, 28.04, 9.49]
    },
    {
     "at": 17.16,
     "say": "Tap Save purchase. The rest of the team is told. The stock goes up only after someone else confirms that it arrived.",
     "img": "phone-866e5a6cb0.webp",
     "spot": [ 52.23, 77.18, 42.64, 6.92]
    }
   ]
  }
 },
 {
  "id": "arrive",
  "title": "Confirming what arrived",
  "area": "purchases",
  "web": {
   "audio": "web-arrive-dd1f56f5.mp3",
   "seconds": 20.89,
   "beats": [
    {
     "at": 0.25,
     "say": "A red number on Purchases means someone else has bought stock, and it is waiting for you to check.",
     "img": "web-e5a8567d16.webp",
     "spot": [ 0.55, 33.44, 18.91, 5.63]
    },
    {
     "at": 6.37,
     "say": "Check the goods. Then click What arrived.",
     "img": "web-e5a8567d16.webp",
     "spot": [ 22.81, 65.13, 10.04, 6.05]
    },
    {
     "at": 9.22,
     "say": "For each product, say whether all of it arrived, only part of it, or none. If you are not sure yet, leave it for later.",
     "img": "web-3fc242da28.webp",
     "spot": [ 31.56, 37.53, 36.88, 32.83]
    },
    {
     "at": 16.69,
     "say": "Then click Confirm. Only what arrived is added to your stock.",
     "img": "web-3fc242da28.webp",
     "spot": [ 57.66, 71.15, 10.78, 6.05]
    }
   ]
  },
  "phone": {
   "audio": "phone-arrive-262095b9.mp3",
   "seconds": 21.94,
   "beats": [
    {
     "at": 0.25,
     "say": "A red number on Purchases, or on the bell, means someone else has bought stock, and it is waiting for you to check.",
     "img": "phone-92f88585b4.webp",
     "spot": [ 58.92, 91.67, 20.93, 8.08]
    },
    {
     "at": 7.39,
     "say": "Check the goods. Then tap What arrived.",
     "img": "phone-112e2bfcdb.webp",
     "spot": [ 5.13, 80.71, 32.94, 5.9]
    },
    {
     "at": 10.24,
     "say": "For each product, say whether all of it arrived, only part of it, or none. If you are not sure yet, leave it for later.",
     "img": "phone-517716ee37.webp",
     "spot": [ 5.13, 36.09, 89.74, 35.51]
    },
    {
     "at": 17.72,
     "say": "Then tap Confirm. Only what arrived is added to your stock.",
     "img": "phone-517716ee37.webp",
     "spot": [ 50, 72.37, 44.87, 5.9]
    }
   ]
  }
 },
 {
  "id": "count",
  "title": "Stock take and value",
  "area": "stocktake",
  "web": {
   "audio": "web-count-7999846e.mp3",
   "seconds": 25.98,
   "beats": [
    {
     "at": 0.25,
     "say": "Stock Take shows what your stock is worth today. Every batch is valued at its own cost price.",
     "img": "web-1abef4004c.webp",
     "spot": [ 21.48, 13.29, 19.14, 18.95]
    },
    {
     "at": 6.52,
     "say": "To count, click Start Counting. Type what you find, in any unit: pieces, nets or boxes.",
     "img": "web-108a56be95.webp",
     "spot": [ 22.5, 31.25, 36.41, 8.68]
    },
    {
     "at": 12.77,
     "say": "If a product has batches bought at different prices, say how much of each batch is left. The app suggests the split for you.",
     "img": "web-108a56be95.webp",
     "spot": [ 22.5, 40.2, 36.41, 17.63]
    },
    {
     "at": 20.77,
     "say": "The bar at the bottom shows the difference in value. Click Save count when you finish.",
     "img": "web-108a56be95.webp",
     "spot": [ 21.48, 81.71, 77.03, 16.84]
    }
   ]
  },
  "phone": {
   "audio": "phone-count-a757fa33.mp3",
   "seconds": 28.24,
   "beats": [
    {
     "at": 0.25,
     "say": "To count your stock, tap More, then Stock Take. The green tile shows what your stock is worth today, with every batch at its own cost price.",
     "img": "phone-25729d6f70.webp",
     "spot": [ 1.79, 17.56, 96.41, 15.96]
    },
    {
     "at": 9.53,
     "say": "Tap Count. Then type what you find, in any unit: pieces, nets or boxes.",
     "img": "phone-5cefb16c98.webp",
     "spot": [ 5.13, 44.49, 89.74, 8.46]
    },
    {
     "at": 15.06,
     "say": "If a product has batches bought at different prices, say how much of each batch is left. The app suggests the split for you.",
     "img": "phone-5cefb16c98.webp",
     "spot": [ 5.13, 53.21, 89.74, 17.18]
    },
    {
     "at": 23.06,
     "say": "The bar at the bottom shows the difference in value. Tap Save count when you finish.",
     "img": "phone-5cefb16c98.webp",
     "spot": [ 1.79, 73.97, 96.41, 16.41]
    }
   ]
  }
 },
 {
  "id": "customers",
  "title": "Customers and debt",
  "area": "customers",
  "web": {
   "audio": "web-customers-8e749060.mp3",
   "seconds": 11.45,
   "beats": [
    {
     "at": 0.25,
     "say": "Customers and Debt shows who owes you money, and for how long.",
     "img": "web-90f8e92521.webp",
     "spot": [ 21.56, 20.26, 76.88, 27.43]
    },
    {
     "at": 4.27,
     "say": "Click a customer to see what they owe, their credit limit and their statement.",
     "img": "web-2ea8e2afbe.webp",
     "spot": [ 62.5, 11.45, 36.02, 9.21]
    },
    {
     "at": 8.85,
     "say": "When they pay, click Record payment.",
     "img": "web-2ea8e2afbe.webp",
     "spot": [ 61.56, 21.45, 11.8, 5.53]
    }
   ]
  },
  "phone": {
   "audio": "phone-customers-9c3250e8.mp3",
   "seconds": 12.09,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Customers, to see who owes you money, and for how long.",
     "img": "phone-9340ca2470.webp",
     "spot": [ 2.05, 38.21, 95.9, 26.15]
    },
    {
     "at": 4.91,
     "say": "Tap a customer to see what they owe, their credit limit and their statement.",
     "img": "phone-1cae9a390e.webp",
     "spot": [ 8.21, 11.15, 86.92, 8.97]
    },
    {
     "at": 9.55,
     "say": "When they pay, tap Record payment.",
     "img": "phone-1cae9a390e.webp",
     "spot": [ 5.13, 20.9, 38.71, 5.38]
    }
   ]
  }
 },
 {
  "id": "spoilage",
  "title": "Recording spoilage",
  "area": "spoilage",
  "web": {
   "audio": "web-spoilage-3bd561ac.mp3",
   "seconds": 11.87,
   "beats": [
    {
     "at": 0.25,
     "say": "When produce goes bad, open the Spoilage Log and click Log Waste.",
     "img": "web-d677b21089.webp",
     "spot": [ 88.25, 4.87, 10.27, 6.58]
    },
    {
     "at": 4.85,
     "say": "Choose the product, the quantity and the reason. The loss is taken off your profit, so your figures stay true.",
     "img": "web-78836ea339.webp",
     "spot": [ 29.61, 28.29, 40.78, 43.42]
    }
   ]
  },
  "phone": {
   "audio": "phone-spoilage-e786dc07.mp3",
   "seconds": 11.46,
   "beats": [
    {
     "at": 0.25,
     "say": "When produce goes bad, tap More, then Spoilage, and tap Add.",
     "img": "phone-23a06ff653.webp",
     "spot": [ 32.56, 17.05, 15.9, 7.44]
    },
    {
     "at": 4.43,
     "say": "Choose the product, the quantity and the reason. The loss is taken off your profit, so your figures stay true.",
     "img": "phone-ebb49326f6.webp",
     "spot": [ 0.51, 26.54, 98.97, 46.92]
    }
   ]
  }
 },
 {
  "id": "sales",
  "title": "Finding a past sale",
  "area": "sales",
  "web": {
   "audio": "web-sales-b16960c4.mp3",
   "seconds": 8.76,
   "beats": [
    {
     "at": 0.25,
     "say": "Sales History keeps every sale. Search by customer or receipt number, or choose the dates.",
     "img": "web-f1e2919289.webp",
     "spot": [ 21.48, 13.29, 60.16, 6.05]
    },
    {
     "at": 6.51,
     "say": "Click a sale to see what was sold.",
     "img": "web-f1e2919289.webp",
     "spot": [ 21.56, 20.26, 76.88, 18.88]
    }
   ]
  },
  "phone": {
   "audio": "phone-sales-0d292c8a.mp3",
   "seconds": 9.4,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Sales, to see every sale. Search by customer or receipt number, or choose the dates.",
     "img": "phone-6024732186.webp",
     "spot": [ 1.79, 17.56, 96.41, 16.15]
    },
    {
     "at": 7.14,
     "say": "Tap a sale to see what was sold.",
     "img": "phone-6024732186.webp",
     "spot": [ 2.05, 35.64, 95.9, 17.82]
    }
   ]
  }
 },
 {
  "id": "reports",
  "title": "Reports",
  "area": "reports",
  "web": {
   "audio": "web-reports-48739995.mp3",
   "seconds": 7.46,
   "beats": [
    {
     "at": 0.25,
     "say": "In Reports, choose the days you want, then click Download PDF. Several days come as one file.",
     "img": "web-782efa6b6f.webp",
     "spot": [ 21.48, 13.29, 60.78, 38.95]
    }
   ]
  },
  "phone": {
   "audio": "phone-reports-95a19a43.mp3",
   "seconds": 8.06,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Reports. Choose the days you want, then tap Download PDF. Several days come as one file.",
     "img": "phone-c44cfe8a3a.webp",
     "spot": [ 1.79, 19.62, 96.41, 61.79]
    }
   ]
  }
 },
 {
  "id": "settings",
  "title": "Settings and staff",
  "area": "settings",
  "web": {
   "audio": "web-settings-a5d36c40.mp3",
   "seconds": 19.55,
   "beats": [
    {
     "at": 0.25,
     "say": "In Settings, set your delivery fee, the rider charges and your riders.",
     "img": "web-35d77126c7.webp",
     "spot": [ 21.48, 21.71, 77.03, 32.11]
    },
    {
     "at": 4.97,
     "say": "Users and roles decides who can open each page. For example, a cashier may only sell.",
     "img": "web-1f5aa2ce31.webp",
     "spot": [ 21.48, 21.71, 77.03, 58.95]
    },
    {
     "at": 11.52,
     "say": "Archive Now copies all your records to Google Sheets. Old records are removed only when the database is almost full.",
     "img": "web-35d77126c7.webp",
     "spot": [ 0.55, 84.34, 18.91, 6.58]
    }
   ]
  },
  "phone": {
   "audio": "phone-settings-b59e61e4.mp3",
   "seconds": 21.29,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Settings, to set your delivery fee, the rider charges and your riders.",
     "img": "phone-5ea2f650e3.webp",
     "spot": [ 1.79, 27.82, 96.41, 67.69]
    },
    {
     "at": 5.86,
     "say": "Users and roles decides who can open each page. For example, a cashier may only sell.",
     "img": "phone-dfd9a8870d.webp",
     "spot": [ 1.79, 27.82, 96.41, 62.05]
    },
    {
     "at": 12.41,
     "say": "Archive Now, under More, copies all your records to Google Sheets. Old records are removed only when the database is almost full.",
     "img": "phone-88892b31bd.webp",
     "spot": [ 4.87, 86.79, 29.74, 10.77]
    }
   ]
  }
 },
 {
  "id": "end",
  "title": "You are ready",
  "web": {
   "audio": "web-end-a699508a.mp3",
   "seconds": 7.06,
   "beats": [
    {
     "at": 0.25,
     "say": "That is all. You can come back at any time: Tutorial is the last option in the menu. Happy selling!",
     "img": "web-6fc7f7556e.webp",
     "spot": [ 0.55, 65.1, 18.91, 5.63]
    }
   ]
  },
  "phone": {
   "audio": "phone-end-0987fee5.mp3",
   "seconds": 7.12,
   "beats": [
    {
     "at": 0.25,
     "say": "That is all. You can come back at any time: tap More, then Tutorial, the last option. Happy selling!",
     "img": "phone-de4aa99bda.webp",
     "spot": [ 65.38, 86.79, 29.74, 10.77]
    }
   ]
  }
 }
];
