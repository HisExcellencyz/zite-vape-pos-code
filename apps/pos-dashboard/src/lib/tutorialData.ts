// The spoken tutorial: words, pictures, voice files and what each sentence lights up.
// The pictures use sample data. Files are in the "tutorial" folder of the GitHub code repository.
import type { Step } from '../components/TutorialPlayer';

export const TUTORIAL_MEDIA = 'https://cdn.jsdelivr.net/gh/HisExcellencyz/zite-vape-pos-code@26f5641c8f0834d863582841e872ac158068d1a0/tutorial/sayari/';
export const STEPS: Step[] = [
 {
  "id": "welcome",
  "title": "Getting started",
  "web": {
   "audio": "web-welcome-9a6bc213.mp3",
   "seconds": 35.28,
   "beats": [
    {
     "at": 0.25,
     "say": "Welcome to Sayari Matunda. This short tutorial shows you how to sell, buy and count your stock.",
     "img": "web-1abef4004c.webp"
    },
    {
     "at": 6.91,
     "say": "This panel on the left is the menu, in short groups. Click a name to open that page.",
     "img": "web-1abef4004c.webp",
     "spot": [ 0.16, 13.55, 20.23, 70.53]
    },
    {
     "at": 12.85,
     "say": "Click this button, at the bottom of the panel, to see icons only. This gives you more space, and the logo becomes the small one.",
     "img": "web-1abef4004c.webp",
     "spot": [ 15.47, 92.37, 3.28, 5.53]
    },
    {
     "at": 21.1,
     "say": "Click the same button again to bring back the names.",
     "img": "web-1f5aa2ce31.webp",
     "spot": [ 1.17, 92.37, 3.28, 5.53]
    },
    {
     "at": 24.51,
     "say": "Some pages have tabs at the top. Inventory, for example, has Products, Purchase Orders, Stock Check and Spoilage. The top stays in place while you scroll.",
     "img": "web-2ea8e2afbe.webp",
     "spot": [ 44.03, 0.53, 34.39, 7.11]
    }
   ]
  },
  "phone": {
   "audio": "phone-count-a757fa33.mp3",
   "seconds": 31.69,
   "beats": [
    {
     "at": 0.25,
     "say": "Welcome to Sayari Matunda. This short tutorial shows you how to sell, buy and count your stock.",
     "img": "phone-51b094dba4.webp"
    },
    {
     "at": 6.91,
     "say": "The main pages are at the bottom of the screen. Tap an icon to open its page.",
     "img": "phone-51b094dba4.webp",
     "spot": [ 0.51, 91.03, 98.97, 8.72]
    },
    {
     "at": 12.25,
     "say": "Tap More to find the rest, such as Customers and Settings.",
     "img": "phone-51b094dba4.webp",
     "spot": [ 78.31, 91.67, 20.92, 8.08]
    },
    {
     "at": 16.21,
     "say": "Tap any of these to open it. The Tutorial is always the last one.",
     "img": "phone-866e5a6cb0.webp",
     "spot": [ 0.51, 66.92, 98.97, 32.82]
    },
    {
     "at": 20.91,
     "say": "Some pages have tabs at the top. Inventory, for example, has Products, Purchase Orders, Stock Check and Spoilage. The top stays in place while you scroll.",
     "img": "phone-929b006d16.webp",
     "spot": [ 0.51, 7.56, 98.97, 6.92]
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
   "seconds": 17.48,
   "beats": [
    {
     "at": 0.25,
     "say": "The Dashboard shows how the business is doing. The first tile is your net profit: sales, minus what the produce cost you, courier fees and spoilage.",
     "img": "web-3fc242da28.webp",
     "spot": [ 21.48, 17.11, 12.45, 25.26]
    },
    {
     "at": 10.5,
     "say": "Click Today, 7 days or 30 days to change the period.",
     "img": "web-3fc242da28.webp",
     "spot": [ 21.48, 10.79, 22.07, 5.53]
    },
    {
     "at": 14.62,
     "say": "Low-Stock Alerts shows what to buy soon.",
     "img": "web-3fc242da28.webp",
     "spot": [ 60.55, 44.21, 37.97, 44.21]
    }
   ]
  },
  "phone": {
   "audio": "phone-daily-ac42228e.mp3",
   "seconds": 17.49,
   "beats": [
    {
     "at": 0.25,
     "say": "The Dashboard shows how the business is doing. The first tile is your net profit: sales, minus what the produce cost you, courier fees and spoilage.",
     "img": "phone-3950dcad71.webp",
     "spot": [ 1.79, 24.62, 96.41, 15.96]
    },
    {
     "at": 10.5,
     "say": "Tap Today, 7 days or 30 days to change the period.",
     "img": "phone-3950dcad71.webp",
     "spot": [ 1.79, 18.46, 96.41, 5.38]
    },
    {
     "at": 14.63,
     "say": "Low-Stock Alerts shows what to buy soon.",
     "img": "phone-9340ca2470.webp",
     "spot": [ 1.79, 44.87, 96.41, 22.69]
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
   "seconds": 9.49,
   "beats": [
    {
     "at": 0.25,
     "say": "Open the Dashboard and click the Reports tab. Choose the days you want, then click Download PDF. Several days come as one file.",
     "img": "web-6fc7f7556e.webp",
     "spot": [ 21.48, 10.79, 60.78, 42.37]
    }
   ]
  },
  "phone": {
   "audio": "phone-reports-95a19a43.mp3",
   "seconds": 9.51,
   "beats": [
    {
     "at": 0.25,
     "say": "Open the Dashboard and tap the Reports tab. Choose the days you want, then tap Download PDF. Several days come as one file.",
     "img": "phone-82f359e349.webp",
     "spot": [ 1.79, 20.51, 96.41, 65.13]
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
   "seconds": 38.22,
   "beats": [
    {
     "at": 0.25,
     "say": "To make a sale, open POS. Then click the product the customer wants.",
     "img": "web-1abef4004c.webp",
     "spot": [ 56.88, 25.26, 11.64, 24.65]
    },
    {
     "at": 5.63,
     "say": "Choose the quantity: a quarter, a half, one, or type your own. Then click how it is sold, such as a kilo or a crate.",
     "img": "web-25de099ef3.webp",
     "spot": [ 21.48, 72.5, 47.03, 26.05]
    },
    {
     "at": 13.57,
     "say": "The item goes into Current Sale, on the right. Use plus and minus to change the quantity.",
     "img": "web-35d77126c7.webp",
     "spot": [ 71.25, 19.34, 25.62, 6.05]
    },
    {
     "at": 19.78,
     "say": "Choose how the customer pays: Cash, Mobile or Store Credit. For Store Credit, choose the customer first.",
     "img": "web-35d77126c7.webp",
     "spot": [ 71.25, 28.42, 25.62, 11.32]
    },
    {
     "at": 26.96,
     "say": "For a delivery, switch this on and add the fee and the rider.",
     "img": "web-35d77126c7.webp",
     "spot": [ 72.27, 42.24, 23.59, 3.95]
    },
    {
     "at": 30.84,
     "say": "Then click Complete Sale. The stock goes down by itself.",
     "img": "web-35d77126c7.webp",
     "spot": [ 71.25, 57.11, 25.62, 7.11]
    },
    {
     "at": 34.97,
     "say": "You can print the receipt here, or start a new sale.",
     "img": "web-90f8e92521.webp",
     "spot": [ 34.61, 23.42, 30.78, 53.16]
    }
   ]
  },
  "phone": {
   "audio": "phone-sell-945aa6b3.mp3",
   "seconds": 37.88,
   "beats": [
    {
     "at": 0.25,
     "say": "To make a sale, tap POS at the bottom. Then tap the product the customer wants.",
     "img": "phone-51b094dba4.webp",
     "spot": [ 50.26, 51.75, 47.95, 24.7]
    },
    {
     "at": 6.17,
     "say": "Choose the quantity: a quarter, a half, one, or type your own. Then tap how it is sold, such as a kilo or a crate.",
     "img": "phone-92f88585b4.webp",
     "spot": [ 0.51, 75.26, 98.97, 24.49]
    },
    {
     "at": 14.11,
     "say": "Tap View sale to see the items. Use plus and minus to change the quantity.",
     "img": "phone-112e2bfcdb.webp",
     "spot": [ 4.1, 54.23, 91.79, 5.9]
    },
    {
     "at": 19.47,
     "say": "Choose how the customer pays: Cash, Mobile or Store Credit. For Store Credit, choose the customer first.",
     "img": "phone-112e2bfcdb.webp",
     "spot": [ 4.1, 63.08, 91.79, 11.03]
    },
    {
     "at": 26.65,
     "say": "For a delivery, switch this on and add the fee and the rider.",
     "img": "phone-112e2bfcdb.webp",
     "spot": [ 7.44, 76.54, 85.13, 3.85]
    },
    {
     "at": 30.53,
     "say": "Then tap Complete Sale. The stock goes down by itself.",
     "img": "phone-112e2bfcdb.webp",
     "spot": [ 4.1, 91.03, 91.79, 6.92]
    },
    {
     "at": 34.63,
     "say": "You can print the receipt here, or start a new sale.",
     "img": "phone-25729d6f70.webp",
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
   "seconds": 39.54,
   "beats": [
    {
     "at": 0.25,
     "say": "In Inventory, the Products tab lists every product, with its stock and its cost. An orange label means the stock is running low.",
     "img": "web-2ea8e2afbe.webp",
     "spot": [ 21.56, 23.82, 76.88, 43.49]
    },
    {
     "at": 9.2,
     "say": "To add a new product, click Add Product.",
     "img": "web-2ea8e2afbe.webp",
     "spot": [ 87.44, 6.97, 11.07, 6.58]
    },
    {
     "at": 12.27,
     "say": "Type the product name, choose the category, and set the level at which you want a low stock warning.",
     "img": "web-108a56be95.webp",
     "spot": [ 25.31, 24.13, 49.38, 19.34]
    },
    {
     "at": 18.74,
     "say": "Now set the units. Only the primary unit is needed, for example the kilo. You can add a second unit, such as a crate, and a third, such as a sack. Say how many kilos each one holds, and its price.",
     "img": "web-108a56be95.webp",
     "spot": [ 26.33, 53.34, 47.34, 38.68]
    },
    {
     "at": 32.42,
     "say": "Click any product to see its batches. Each batch keeps its own cost price, and the oldest batch sells first.",
     "img": "web-311b46c0fb.webp",
     "spot": [ 61.56, 31.24, 12.66, 20.53]
    }
   ]
  },
  "phone": {
   "audio": "phone-products-73572586.mp3",
   "seconds": 38.94,
   "beats": [
    {
     "at": 0.25,
     "say": "In Inventory, the Products tab lists every product, with its stock and its cost. An orange label means the stock is running low.",
     "img": "phone-929b006d16.webp",
     "spot": [ 2.05, 39.62, 95.9, 47.95]
    },
    {
     "at": 9.2,
     "say": "To add a new product, tap Add.",
     "img": "phone-929b006d16.webp",
     "spot": [ 32.56, 17.95, 15.9, 7.44]
    },
    {
     "at": 11.58,
     "say": "Type the product name, choose the category, and set the level at which you want a low stock warning.",
     "img": "phone-87297d5242.webp",
     "spot": [ 5.13, 22.59, 89.74, 38.33]
    },
    {
     "at": 18.05,
     "say": "Now set the units. Only the primary unit is needed, for example the kilo. You can add a second unit, such as a crate, and a third, such as a sack. Say how many kilos each one holds, and its price.",
     "img": "phone-88892b31bd.webp",
     "spot": [ 8.46, 62.33, 83.08, 37.41]
    },
    {
     "at": 31.73,
     "say": "Tap any product to see its batches. Each batch keeps its own cost price, and the oldest batch sells first.",
     "img": "phone-517716ee37.webp",
     "spot": [ 5.13, 76.51, 41.56, 20]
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
   "seconds": 34.29,
   "beats": [
    {
     "at": 0.25,
     "say": "When you buy stock, open Inventory and click the Purchase Orders tab. Then click New Order.",
     "img": "web-705f1f0776.webp",
     "spot": [ 88.15, 6.97, 10.37, 6.58]
    },
    {
     "at": 6.67,
     "say": "Pick the supplier, or type a new name. Then choose the product, the quantity and the unit.",
     "img": "web-747a9a9e15.webp",
     "spot": [ 25.31, 22.37, 49.38, 24.08]
    },
    {
     "at": 12.43,
     "say": "Enter the cost price you paid this time. If the price has changed, the app keeps this stock as a separate batch with its own cost.",
     "img": "web-775f3e3784.webp",
     "spot": [ 57.79, 36.71, 15.89, 9.74]
    },
    {
     "at": 20.68,
     "say": "If a courier brings the goods, add the courier fee. It is counted in what the purchase costs you.",
     "img": "web-782efa6b6f.webp",
     "spot": [ 26.33, 58.08, 47.34, 6.05]
    },
    {
     "at": 26.72,
     "say": "Click Save order. The rest of the team is told. The stock goes up only after someone else confirms that it arrived.",
     "img": "web-782efa6b6f.webp",
     "spot": [ 63.72, 88.47, 10.97, 7.11]
    }
   ]
  },
  "phone": {
   "audio": "phone-sales-5796d695.mp3",
   "seconds": 34.14,
   "beats": [
    {
     "at": 0.25,
     "say": "When you buy stock, tap Inventory at the bottom, then Purchase Orders at the top. Then tap New.",
     "img": "phone-89094cedd8.webp",
     "spot": [ 17.18, 17.95, 15.9, 7.44]
    },
    {
     "at": 6.51,
     "say": "Pick the supplier, or type a new name. Then choose the product, the quantity and the unit.",
     "img": "phone-6024732186.webp",
     "spot": [ 5.13, 23.72, 89.74, 23.46]
    },
    {
     "at": 12.27,
     "say": "Enter the cost price you paid this time. If the price has changed, the app keeps this stock as a separate batch with its own cost.",
     "img": "phone-7284623186.webp",
     "spot": [ 63.5, 37.69, 28.04, 9.49]
    },
    {
     "at": 20.52,
     "say": "If a courier brings the goods, add the courier fee. It is counted in what the purchase costs you.",
     "img": "phone-a5e531c845.webp",
     "spot": [ 8.46, 58.23, 83.08, 7.18]
    },
    {
     "at": 26.57,
     "say": "Tap Save order. The rest of the team is told. The stock goes up only after someone else confirms that it arrived.",
     "img": "phone-a5e531c845.webp",
     "spot": [ 58.88, 89.13, 35.99, 6.92]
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
   "seconds": 22.37,
   "beats": [
    {
     "at": 0.25,
     "say": "A red number on Inventory means someone else has bought stock, and it is waiting for you to check, in Purchase Orders.",
     "img": "web-8973c8615c.webp",
     "spot": [ 0.55, 24.77, 18.91, 5.4]
    },
    {
     "at": 7.84,
     "say": "Check the goods. Then click What arrived.",
     "img": "web-8973c8615c.webp",
     "spot": [ 22.81, 68.42, 10.04, 6.05]
    },
    {
     "at": 10.69,
     "say": "For each product, say whether all of it arrived, only part of it, or none. If you are not sure yet, leave it for later.",
     "img": "web-78836ea339.webp",
     "spot": [ 31.56, 37.53, 36.88, 32.83]
    },
    {
     "at": 18.16,
     "say": "Then click Confirm. Only what arrived is added to your stock.",
     "img": "web-78836ea339.webp",
     "spot": [ 57.66, 71.15, 10.78, 6.05]
    }
   ]
  },
  "phone": {
   "audio": "phone-customers-9c3250e8.mp3",
   "seconds": 23.41,
   "beats": [
    {
     "at": 0.25,
     "say": "A red number on Inventory, or on the bell, means someone else has bought stock, and it is waiting for you to check, in Purchase Orders.",
     "img": "phone-89094cedd8.webp",
     "spot": [ 39.54, 91.67, 20.92, 8.08]
    },
    {
     "at": 8.87,
     "say": "Check the goods. Then tap What arrived.",
     "img": "phone-bc05ddf0fb.webp",
     "spot": [ 5.13, 80.71, 32.94, 5.9]
    },
    {
     "at": 11.72,
     "say": "For each product, say whether all of it arrived, only part of it, or none. If you are not sure yet, leave it for later.",
     "img": "phone-c1a306d8c2.webp",
     "spot": [ 5.13, 36.09, 89.74, 35.51]
    },
    {
     "at": 19.19,
     "say": "Then tap Confirm. Only what arrived is added to your stock.",
     "img": "phone-c2a3291f44.webp",
     "spot": [ 50, 72.37, 44.87, 5.9]
    }
   ]
  }
 },
 {
  "id": "receive",
  "title": "Receiving items",
  "area": "purchases",
  "web": {
   "audio": "phone-arrive-262095b9.mp3",
   "seconds": 20.35,
   "beats": [
    {
     "at": 0.25,
     "say": "When goods are already here, open Inventory, then Stock Check, and click Receive Items.",
     "img": "web-245670d4bb.webp",
     "spot": [ 74.9, 6.97, 11.76, 6.58]
    },
    {
     "at": 6.28,
     "say": "If a colleague already ordered them, the order is at the top. Confirm it there, so nothing is added twice.",
     "img": "web-cea029f6b2.webp",
     "spot": [ 25.31, 14.53, 49.38, 13.42]
    },
    {
     "at": 13.24,
     "say": "If not, choose the product, the quantity and the cost. Then click Add to stock. The stock goes up at once.",
     "img": "web-d677b21089.webp",
     "spot": [ 62.71, 89.4, 11.97, 7.11]
    }
   ]
  },
  "phone": {
   "audio": "phone-sales-0d292c8a.mp3",
   "seconds": 19.63,
   "beats": [
    {
     "at": 0.25,
     "say": "When goods are already here, tap Inventory, then Stock Check. Then tap Receive.",
     "img": "phone-c3a6d1bfd3.webp",
     "spot": [ 17.18, 17.95, 15.9, 7.44]
    },
    {
     "at": 5.62,
     "say": "If a colleague already ordered them, the order is at the top. Confirm it there, so nothing is added twice.",
     "img": "phone-c44cfe8a3a.webp",
     "spot": [ 5.13, 15.8, 89.74, 15.64]
    },
    {
     "at": 12.58,
     "say": "If not, choose the product, the quantity and the cost. Then tap Add to stock. The stock goes up at once.",
     "img": "phone-cc99d9bed3.webp",
     "spot": [ 55.58, 89.64, 39.29, 6.92]
    }
   ]
  }
 },
 {
  "id": "count",
  "title": "Stock check and variance",
  "area": "stocktake",
  "web": {
   "audio": "web-count-7999846e.mp3",
   "seconds": 41.52,
   "beats": [
    {
     "at": 0.25,
     "say": "In Inventory, the Stock Check tab shows what your stock is worth today. Every batch is valued at its own cost price.",
     "img": "web-da42e3b0ce.webp",
     "spot": [ 21.48, 16.58, 19.14, 18.95]
    },
    {
     "at": 8.17,
     "say": "To count, click Start Counting. Type what you find, in any unit: pieces, nets or boxes.",
     "img": "web-e5a8567d16.webp",
     "spot": [ 22.5, 34.54, 36.41, 8.68]
    },
    {
     "at": 14.42,
     "say": "If a product has batches bought at different prices, say how much of each batch is left. The app suggests the split for you.",
     "img": "web-f0cb7a59d8.webp",
     "spot": [ 22.5, 43.49, 36.41, 17.63]
    },
    {
     "at": 22.42,
     "say": "When you finish, click Review variance.",
     "img": "web-f0cb7a59d8.webp",
     "spot": [ 21.48, 87.5, 77.03, 11.05]
    },
    {
     "at": 25.19,
     "say": "The variance report compares what the app expected with what you counted. Red is missing stock, and green is extra.",
     "img": "web-f1e2919289.webp",
     "spot": [ 21.64, 48.52, 56.72, 11.45]
    },
    {
     "at": 32.83,
     "say": "If it is right, click Update stock. Your stock now matches your count.",
     "img": "web-f1e2919289.webp",
     "spot": [ 68.92, 67.73, 9.52, 6.05]
    },
    {
     "at": 37.59,
     "say": "The report is kept here, and you can download it at any time.",
     "img": "web-f99d951533.webp",
     "spot": [ 66.08, 64.05, 12.36, 6.58]
    }
   ]
  },
  "phone": {
   "audio": "phone-count-cb8f5a41.mp3",
   "seconds": 42.54,
   "beats": [
    {
     "at": 0.25,
     "say": "To count your stock, tap Inventory, then Stock Check. The first tile shows what your stock is worth today, with every batch at its own cost price.",
     "img": "phone-c3a6d1bfd3.webp",
     "spot": [ 1.79, 25.64, 96.41, 15.96]
    },
    {
     "at": 9.97,
     "say": "Tap Count. Then type what you find, in any unit: pieces, nets or boxes.",
     "img": "phone-d99b6bea56.webp",
     "spot": [ 5.13, 44.49, 89.74, 8.46]
    },
    {
     "at": 15.5,
     "say": "If a product has batches bought at different prices, say how much of each batch is left. The app suggests the split for you.",
     "img": "phone-d99b6bea56.webp",
     "spot": [ 5.13, 53.21, 89.74, 17.18]
    },
    {
     "at": 23.5,
     "say": "When you finish, tap Review variance.",
     "img": "phone-d99b6bea56.webp",
     "spot": [ 1.79, 79.62, 96.41, 10.77]
    },
    {
     "at": 26.25,
     "say": "The variance report compares what the app expected with what you counted. Red is missing stock, and green is extra.",
     "img": "phone-de4aa99bda.webp",
     "spot": [ 5.38, 49.58, 94.1, 11.15]
    },
    {
     "at": 33.89,
     "say": "If it is right, tap Update stock. Your stock now matches your count.",
     "img": "phone-de4aa99bda.webp",
     "spot": [ 50, 68.3, 44.87, 5.9]
    },
    {
     "at": 38.61,
     "say": "The report is kept here, and you can download it at any time.",
     "img": "phone-dfd9a8870d.webp",
     "spot": [ 78.97, 62.92, 15.9, 7.44]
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
   "seconds": 12.98,
   "beats": [
    {
     "at": 0.25,
     "say": "When produce goes bad, open Inventory, then the Spoilage tab, and click Log Waste.",
     "img": "phone-000cc94054.webp",
     "spot": [ 88.25, 6.97, 10.27, 6.58]
    },
    {
     "at": 5.96,
     "say": "Choose the product, the quantity and the reason. The loss is taken off your profit, so your figures stay true.",
     "img": "phone-0ce4f3813b.webp",
     "spot": [ 29.61, 28.29, 40.78, 43.42]
    }
   ]
  },
  "phone": {
   "audio": "phone-spoilage-e786dc07.mp3",
   "seconds": 11.93,
   "beats": [
    {
     "at": 0.25,
     "say": "When produce goes bad, tap Inventory, then Spoilage, and tap Add.",
     "img": "phone-e4d6dbeade.webp",
     "spot": [ 32.56, 17.95, 15.9, 7.44]
    },
    {
     "at": 4.91,
     "say": "Choose the product, the quantity and the reason. The loss is taken off your profit, so your figures stay true.",
     "img": "phone-ebb49326f6.webp",
     "spot": [ 0.51, 26.54, 98.97, 46.92]
    }
   ]
  }
 },
 {
  "id": "daily",
  "title": "Daily record",
  "area": "daily",
  "web": {
   "audio": "phone-buy-a0f8ee89.mp3",
   "seconds": 31.87,
   "beats": [
    {
     "at": 0.25,
     "say": "Each day, open Daily Record, under Finances. It keeps the money of each day, typed by hand. Click Record a Day.",
     "img": "phone-0def68052b.webp",
     "spot": [ 87.12, 0.79, 11.39, 6.58]
    },
    {
     "at": 8.23,
     "say": "Type the collection, the expenses, the debts paid, and what was left unpaid. If you like, click Use app figures, and the app fills in what it knows.",
     "img": "phone-0f56cb6bd2.webp",
     "spot": [ 31.64, 28.82, 36.72, 31.71]
    },
    {
     "at": 17.65,
     "say": "Outstanding debts is worked out for you: the last total, plus unpaid, minus debts paid. You can type over it.",
     "img": "phone-0f56cb6bd2.webp",
     "spot": [ 31.64, 59.21, 36.72, 9.34]
    },
    {
     "at": 25.16,
     "say": "Check the cash in hand, then click Save day.",
     "img": "phone-0f56cb6bd2.webp",
     "spot": [ 31.56, 82.63, 36.88, 7.63]
    },
    {
     "at": 28.31,
     "say": "Every day is in this table. Click a heading to sort it.",
     "img": "phone-1a44175789.webp",
     "spot": [ 21.56, 39.74, 76.88, 60]
    }
   ]
  },
  "phone": {
   "audio": "phone-customers-55037dc5.mp3",
   "seconds": 33.49,
   "beats": [
    {
     "at": 0.25,
     "say": "Each day, tap Finances, then Daily Record. It keeps the money of each day, typed by hand. Tap Record.",
     "img": "phone-f02f849fd8.webp",
     "spot": [ 82.31, 14.87, 15.9, 7.44]
    },
    {
     "at": 7.55,
     "say": "Type the collection, the expenses, the debts paid, and what was left unpaid. If you like, tap Use app figures, and the app fills in what it knows.",
     "img": "phone-f1711c5043.webp",
     "spot": [ 5.38, 28.33, 89.23, 32.95]
    },
    {
     "at": 17,
     "say": "Outstanding debts is worked out for you: the last total, plus unpaid, minus debts paid. You can type over it.",
     "img": "phone-f1711c5043.webp",
     "spot": [ 5.38, 60, 89.23, 9.1]
    },
    {
     "at": 24.5,
     "say": "Check the cash in hand, then tap Save day.",
     "img": "phone-f1711c5043.webp",
     "spot": [ 5.13, 82.82, 89.74, 7.44]
    },
    {
     "at": 27.64,
     "say": "Every day is in this table. Slide it to the left to see more, and tap a heading to sort it.",
     "img": "phone-fb9a422a92.webp",
     "spot": [ 2.05, 28.78, 97.44, 59.36]
    }
   ]
  }
 },
 {
  "id": "expenses",
  "title": "Expenses",
  "area": "daily",
  "web": {
   "audio": "web-sales-b16960c4.mp3",
   "seconds": 13.88,
   "beats": [
    {
     "at": 0.25,
     "say": "Click Expenses, under Finances, to see what was spent each day, and how much of your collection it took.",
     "img": "phone-1cae9a390e.webp",
     "spot": [ 40.78, 17.11, 57.73, 16.84]
    },
    {
     "at": 6.77,
     "say": "These are the same figures as in the Daily Record. To add a day, click here, type the expenses, and save.",
     "img": "phone-1cae9a390e.webp",
     "spot": [ 86.61, 0.79, 11.91, 6.58]
    }
   ]
  },
  "phone": {
   "audio": "phone-expenses-f347d534.mp3",
   "seconds": 13.7,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap Finances, then Expenses, to see what was spent each day, and how much of your collection it took.",
     "img": "phone-feeb905aa6.webp",
     "spot": [ 1.79, 48.01, 47.95, 30.13]
    },
    {
     "at": 6.63,
     "say": "These are the same figures as in the Daily Record. To add a day, tap here, type the expenses, and save.",
     "img": "phone-feeb905aa6.webp",
     "spot": [ 17.18, 17.95, 15.9, 7.44]
    }
   ]
  }
 },
 {
  "id": "sales",
  "title": "Finding a past sale",
  "area": "sales",
  "web": {
   "audio": "web-customers-8e749060.mp3",
   "seconds": 10.1,
   "beats": [
    {
     "at": 0.25,
     "say": "Click Income, under Finances, to see every sale. Search by customer or receipt number, or choose the dates.",
     "img": "phone-2a43556e57.webp",
     "spot": [ 21.48, 10.79, 60.16, 6.05]
    },
    {
     "at": 7.86,
     "say": "Click a sale to see what was sold.",
     "img": "phone-2a43556e57.webp",
     "spot": [ 21.56, 17.76, 76.88, 18.88]
    }
   ]
  },
  "phone": {
   "audio": "phone-sales-41080c1d.mp3",
   "seconds": 10.08,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap Finances, then Income, to see every sale. Search by customer or receipt number, or choose the dates.",
     "img": "phone-062616cdfd.webp",
     "spot": [ 1.79, 22.56, 96.41, 16.15]
    },
    {
     "at": 7.82,
     "say": "Tap a sale to see what was sold.",
     "img": "phone-062616cdfd.webp",
     "spot": [ 2.05, 40.64, 95.9, 17.82]
    }
   ]
  }
 },
 {
  "id": "customers",
  "title": "Customers and debts",
  "area": "customers",
  "web": {
   "audio": "phone-welcome-9441cf82.mp3",
   "seconds": 12.22,
   "beats": [
    {
     "at": 0.25,
     "say": "Click Customers, under People, to see who owes you money, and for how long.",
     "img": "phone-2f0bb3db11.webp",
     "spot": [ 21.56, 17.76, 76.88, 27.43]
    },
    {
     "at": 5.04,
     "say": "Click a customer to see what they owe, their credit limit and their statement.",
     "img": "phone-3b764ee73e.webp",
     "spot": [ 62.5, 11.45, 36.02, 9.21]
    },
    {
     "at": 9.62,
     "say": "When they pay, click Record payment.",
     "img": "phone-3b764ee73e.webp",
     "spot": [ 61.56, 21.45, 11.8, 5.53]
    }
   ]
  },
  "phone": {
   "audio": "phone-customers-641725504e.mp3",
   "seconds": 12.09,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Customers, to see who owes you money, and for how long.",
     "img": "phone-4a0eaeed2c.webp",
     "spot": [ 2.05, 35.51, 95.9, 26.15]
    },
    {
     "at": 4.91,
     "say": "Tap a customer to see what they owe, their credit limit and their statement.",
     "img": "phone-e536776541.webp",
     "spot": [ 8.21, 11.15, 86.92, 8.97]
    },
    {
     "at": 9.55,
     "say": "When they pay, tap Record payment.",
     "img": "phone-e536776541.webp",
     "spot": [ 5.13, 20.9, 38.71, 5.38]
    }
   ]
  }
 },
 {
  "id": "suppliers",
  "title": "Paying suppliers",
  "area": "suppliers",
  "web": {
   "audio": "phone-dashboard-da42cd1d.mp3",
   "seconds": 18.44,
   "beats": [
    {
     "at": 0.25,
     "say": "Click Suppliers, under People. Every purchase adds its own bill here, and it stays until you pay it.",
     "img": "phone-5cefb16c98.webp",
     "spot": [ 21.48, 10.79, 25.57, 16.84]
    },
    {
     "at": 6.83,
     "say": "Click a supplier to see each bill, and what was paid.",
     "img": "phone-5ea2f650e3.webp",
     "spot": [ 59.61, 0.26, 40.23, 99.47]
    },
    {
     "at": 10.25,
     "say": "Click Pay, then type the amount: all of it, or only a part. Choose how you paid, and save. The oldest bills are paid first.",
     "img": "phone-9f2082203b.webp",
     "spot": [ 36.56, 45.92, 26.88, 19.74]
    }
   ]
  },
  "phone": {
   "audio": "phone-suppliers-a875766b.mp3",
   "seconds": 18.19,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Suppliers. Every purchase adds its own bill here, and it stays until you pay it.",
     "img": "phone-41f87a18ea.webp",
     "spot": [ 1.79, 25.64, 96.41, 15.96]
    },
    {
     "at": 6.58,
     "say": "Tap a supplier to see each bill, and what was paid.",
     "img": "phone-1b48a1b717.webp",
     "spot": [ 0.51, 0.26, 98.97, 99.49]
    },
    {
     "at": 9.99,
     "say": "Tap Pay, then type the amount: all of it, or only a part. Choose how you paid, and save. The oldest bills are paid first.",
     "img": "phone-e540872e69.webp",
     "spot": [ 7.18, 46.03, 85.64, 19.23]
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
   "seconds": 21.9,
   "beats": [
    {
     "at": 0.25,
     "say": "In Settings, the Delivery tab sets your delivery fee, the rider charges and your riders.",
     "img": "phone-23a06ff653.webp",
     "spot": [ 21.48, 19.21, 77.03, 32.11]
    },
    {
     "at": 6.16,
     "say": "Users and roles decides who can open each page, and each tab in it. For example, a cashier may only sell.",
     "img": "phone-33dc9eee4f.webp",
     "spot": [ 21.48, 0.26, 77.03, 99.47]
    },
    {
     "at": 13.86,
     "say": "Archive Now copies all your records to Google Sheets. Old records are removed only when the database is almost full.",
     "img": "phone-23a06ff653.webp",
     "spot": [ 0.55, 83.82, 18.91, 6.58]
    }
   ]
  },
  "phone": {
   "audio": "phone-settings-b59e61e4.mp3",
   "seconds": 22.45,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Settings, to set your delivery fee, the rider charges and your riders.",
     "img": "phone-3f2a81ea68.webp",
     "spot": [ 1.79, 22.95, 96.41, 67.69]
    },
    {
     "at": 5.86,
     "say": "Users and roles decides who can open each page, and each tab in it. For example, a cashier may only sell.",
     "img": "phone-cb14c9aa69.webp",
     "spot": [ 1.79, 0.26, 96.41, 99.49]
    },
    {
     "at": 13.56,
     "say": "Archive Now, under More, copies all your records to Google Sheets. Old records are removed only when the database is almost full.",
     "img": "phone-c15eab2819.webp",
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
     "img": "web-1abef4004c.webp",
     "spot": [ 0.55, 66.19, 18.91, 5.4]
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
     "img": "phone-866e5a6cb0.webp",
     "spot": [ 65.38, 86.79, 29.74, 10.77]
    }
   ]
  }
 }
];
