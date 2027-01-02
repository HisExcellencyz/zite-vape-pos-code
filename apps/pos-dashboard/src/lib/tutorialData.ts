// The spoken tutorial: words, pictures, voice files and what each sentence lights up.
// The pictures use sample data. Files are in the "tutorial" folder of the GitHub code repository.
import type { Step } from '../components/TutorialPlayer';

export const TUTORIAL_MEDIA = 'https://cdn.jsdelivr.net/gh/HisExcellencyz/zite-vape-pos-code@6f4b07b7028ec8e307ba644eea3c37d28d1e49de/tutorial/sayari/';
export const STEPS: Step[] = [
 {
  "id": "welcome",
  "title": "Getting started",
  "web": {
   "audio": "web-welcome-9fce6f67.mp3",
   "seconds": 36.95,
   "beats": [
    {
     "at": 0.25,
     "say": "Welcome to Sayari Matunda. This short tutorial shows you how to sell, buy and count your stock.",
     "img": "web-66a1412d08.webp"
    },
    {
     "at": 6.91,
     "say": "This panel on the left is the menu, in short groups. Click a name to open that page.",
     "img": "web-66a1412d08.webp",
     "spot": [ 0.16, 13.55, 20.23, 70.53]
    },
    {
     "at": 12.85,
     "say": "Click this button, at the bottom of the panel, to see icons only. This gives you more space, and the logo becomes the small one.",
     "img": "web-66a1412d08.webp",
     "spot": [ 15.47, 92.37, 3.28, 5.53]
    },
    {
     "at": 21.1,
     "say": "Click the same button again to bring back the names.",
     "img": "web-fbc3f93c8f.webp",
     "spot": [ 1.17, 92.37, 3.28, 5.53]
    },
    {
     "at": 24.51,
     "say": "Some pages have tabs at the top. Inventory, for example, has Products, Purchase Orders, Stock Check and Spoilage. The top stays in place while you scroll, and so do the number tiles.",
     "img": "web-697a1c9a99.webp",
     "spot": [ 45.03, 0.45, 36.41, 7.11]
    }
   ]
  },
  "phone": {
   "audio": "phone-welcome-6f283b3f.mp3",
   "seconds": 34.29,
   "beats": [
    {
     "at": 0.25,
     "say": "Welcome to Sayari Matunda. This short tutorial shows you how to sell, buy and count your stock.",
     "img": "phone-aff4a4c8e8.webp"
    },
    {
     "at": 6.91,
     "say": "The main pages are at the bottom of the screen. Tap an icon to open its page.",
     "img": "phone-aff4a4c8e8.webp",
     "spot": [ 0.51, 91.03, 98.97, 8.72]
    },
    {
     "at": 12.25,
     "say": "Tap More to find the rest, such as Customers and Settings.",
     "img": "phone-aff4a4c8e8.webp",
     "spot": [ 78.31, 91.67, 20.92, 8.08]
    },
    {
     "at": 16.21,
     "say": "Tap any of these to open it. The Tutorial is always the last one.",
     "img": "phone-c53d973281.webp",
     "spot": [ 0.51, 66.92, 98.97, 32.82]
    },
    {
     "at": 20.91,
     "say": "Some pages have tabs at the top. Inventory, for example, has Products, Purchase Orders, Stock Check and Spoilage. The top stays in place while you scroll, and so do the search box and the dates.",
     "img": "phone-64ee854e0d.webp",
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
     "img": "web-19d0ad60ff.webp",
     "spot": [ 21.48, 14.21, 12.86, 13.91]
    },
    {
     "at": 10.5,
     "say": "Click Today, 7 days or 30 days to change the period.",
     "img": "web-19d0ad60ff.webp",
     "spot": [ 21.48, 8.74, 22.87, 5.53]
    },
    {
     "at": 14.62,
     "say": "Low-Stock Alerts shows what to buy soon.",
     "img": "web-19d0ad60ff.webp",
     "spot": [ 60.55, 34.51, 37.97, 43.37]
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
     "img": "phone-9656a42c9a.webp",
     "spot": [ 1.79, 24.74, 96.41, 14.1]
    },
    {
     "at": 10.5,
     "say": "Tap Today, 7 days or 30 days to change the period.",
     "img": "phone-9656a42c9a.webp",
     "spot": [ 1.79, 14.36, 96.41, 5.38]
    },
    {
     "at": 14.63,
     "say": "Low-Stock Alerts shows what to buy soon.",
     "img": "phone-77d48e1264.webp",
     "spot": [ 1.79, 45.33, 96.41, 21.87]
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
     "img": "web-8d623ffeea.webp",
     "spot": [ 21.48, 10.63, 60.78, 42.37]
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
     "img": "phone-3e38f79f00.webp",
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
     "img": "web-66a1412d08.webp",
     "spot": [ 56.88, 25.1, 11.64, 24.65]
    },
    {
     "at": 5.63,
     "say": "Choose the quantity: a quarter, a half, one, or type your own. Then click how it is sold, such as a kilo or a crate.",
     "img": "web-90d0943614.webp",
     "spot": [ 21.48, 72.5, 47.03, 26.05]
    },
    {
     "at": 13.57,
     "say": "The item goes into Current Sale, on the right. Use plus and minus to change the quantity.",
     "img": "web-2252f9f139.webp",
     "spot": [ 71.25, 19.18, 25.62, 6.05]
    },
    {
     "at": 19.78,
     "say": "Choose how the customer pays: Cash, Mobile or Store Credit. For Store Credit, choose the customer first.",
     "img": "web-2252f9f139.webp",
     "spot": [ 71.25, 28.26, 25.62, 11.32]
    },
    {
     "at": 26.96,
     "say": "For a delivery, switch this on and add the fee and the rider.",
     "img": "web-2252f9f139.webp",
     "spot": [ 72.27, 42.08, 23.59, 3.95]
    },
    {
     "at": 30.84,
     "say": "Then click Complete Sale. The stock goes down by itself.",
     "img": "web-2252f9f139.webp",
     "spot": [ 71.25, 56.95, 25.62, 7.11]
    },
    {
     "at": 34.97,
     "say": "You can print the receipt here, or start a new sale.",
     "img": "web-dab34c3536.webp",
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
     "img": "phone-aff4a4c8e8.webp",
     "spot": [ 50.26, 53.93, 47.95, 24.7]
    },
    {
     "at": 6.17,
     "say": "Choose the quantity: a quarter, a half, one, or type your own. Then tap how it is sold, such as a kilo or a crate.",
     "img": "phone-dc8a69df82.webp",
     "spot": [ 0.51, 75.26, 98.97, 24.49]
    },
    {
     "at": 14.11,
     "say": "Tap View sale to see the items. Use plus and minus to change the quantity.",
     "img": "phone-d0d0cb62ac.webp",
     "spot": [ 4.1, 54.23, 91.79, 5.9]
    },
    {
     "at": 19.47,
     "say": "Choose how the customer pays: Cash, Mobile or Store Credit. For Store Credit, choose the customer first.",
     "img": "phone-d0d0cb62ac.webp",
     "spot": [ 4.1, 63.08, 91.79, 11.03]
    },
    {
     "at": 26.65,
     "say": "For a delivery, switch this on and add the fee and the rider.",
     "img": "phone-d0d0cb62ac.webp",
     "spot": [ 7.44, 76.54, 85.13, 3.85]
    },
    {
     "at": 30.53,
     "say": "Then tap Complete Sale. The stock goes down by itself.",
     "img": "phone-d0d0cb62ac.webp",
     "spot": [ 4.1, 91.03, 91.79, 6.92]
    },
    {
     "at": 34.63,
     "say": "You can print the receipt here, or start a new sale.",
     "img": "phone-00b2180092.webp",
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
     "img": "web-697a1c9a99.webp",
     "spot": [ 21.56, 24.73, 76.88, 43.49]
    },
    {
     "at": 9.2,
     "say": "To add a new product, click Add Product.",
     "img": "web-697a1c9a99.webp",
     "spot": [ 87.03, 6.82, 11.48, 6.58]
    },
    {
     "at": 12.27,
     "say": "Type the product name, choose the category, and set the level at which you want a low stock warning.",
     "img": "web-c3c9abce63.webp",
     "spot": [ 25.31, 24.13, 49.38, 19.34]
    },
    {
     "at": 18.74,
     "say": "Now set the units. Only the primary unit is needed, for example the kilo. You can add a second unit, such as a crate, and a third, such as a sack. Say how many kilos each one holds, and its price.",
     "img": "web-53f10b06cb.webp",
     "spot": [ 26.33, 53.34, 47.34, 38.68]
    },
    {
     "at": 32.42,
     "say": "Click any product to see its batches. Each batch keeps its own cost price, and the oldest batch sells first.",
     "img": "web-614831801f.webp",
     "spot": [ 61.56, 31.24, 12.71, 20.53]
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
     "img": "phone-64ee854e0d.webp",
     "spot": [ 2.05, 47.18, 95.9, 47.95]
    },
    {
     "at": 9.2,
     "say": "To add a new product, tap Add.",
     "img": "phone-64ee854e0d.webp",
     "spot": [ 32.56, 25.51, 15.9, 7.44]
    },
    {
     "at": 11.58,
     "say": "Type the product name, choose the category, and set the level at which you want a low stock warning.",
     "img": "phone-618c4d4e08.webp",
     "spot": [ 5.13, 22.59, 89.74, 38.33]
    },
    {
     "at": 18.05,
     "say": "Now set the units. Only the primary unit is needed, for example the kilo. You can add a second unit, such as a crate, and a third, such as a sack. Say how many kilos each one holds, and its price.",
     "img": "phone-7d600afe66.webp",
     "spot": [ 8.46, 62.33, 83.08, 37.41]
    },
    {
     "at": 31.73,
     "say": "Tap any product to see its batches. Each batch keeps its own cost price, and the oldest batch sells first.",
     "img": "phone-0594172a3f.webp",
     "spot": [ 5.13, 74.46, 41.73, 20]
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
     "img": "web-d1331db725.webp",
     "spot": [ 87.9, 6.82, 10.61, 6.58]
    },
    {
     "at": 6.67,
     "say": "Pick the supplier, or type a new name. Then choose the product, the quantity and the unit.",
     "img": "web-d81d3a7535.webp",
     "spot": [ 25.31, 22.37, 49.38, 24.08]
    },
    {
     "at": 12.43,
     "say": "Enter the cost price you paid this time. If the price has changed, the app keeps this stock as a separate batch with its own cost.",
     "img": "web-90c8aac4a1.webp",
     "spot": [ 57.79, 36.71, 15.89, 9.74]
    },
    {
     "at": 20.68,
     "say": "If a courier brings the goods, add the courier fee. It is counted in what the purchase costs you.",
     "img": "web-c55f5e1b0b.webp",
     "spot": [ 26.33, 58.08, 47.34, 6.05]
    },
    {
     "at": 26.72,
     "say": "Click Save order. The rest of the team is told. The stock goes up only after someone else confirms that it arrived.",
     "img": "web-86cde23d00.webp",
     "spot": [ 63.35, 88.47, 11.34, 7.11]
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
     "img": "phone-2dfff58263.webp",
     "spot": [ 17.18, 25.26, 15.9, 7.44]
    },
    {
     "at": 6.51,
     "say": "Pick the supplier, or type a new name. Then choose the product, the quantity and the unit.",
     "img": "phone-c889683db9.webp",
     "spot": [ 5.13, 23.72, 89.74, 23.46]
    },
    {
     "at": 12.27,
     "say": "Enter the cost price you paid this time. If the price has changed, the app keeps this stock as a separate batch with its own cost.",
     "img": "phone-72f41c08e2.webp",
     "spot": [ 63.5, 37.69, 28.04, 9.49]
    },
    {
     "at": 20.52,
     "say": "If a courier brings the goods, add the courier fee. It is counted in what the purchase costs you.",
     "img": "phone-4c89fc30e0.webp",
     "spot": [ 8.46, 58.23, 83.08, 7.18]
    },
    {
     "at": 26.57,
     "say": "Tap Save order. The rest of the team is told. The stock goes up only after someone else confirms that it arrived.",
     "img": "phone-4c89fc30e0.webp",
     "spot": [ 57.67, 89.13, 37.2, 6.92]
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
     "img": "web-4f0fb91e15.webp",
     "spot": [ 0.55, 24.77, 18.91, 5.4]
    },
    {
     "at": 7.84,
     "say": "Check the goods. Then click What arrived.",
     "img": "web-4f0fb91e15.webp",
     "spot": [ 22.81, 63.72, 10.22, 6.05]
    },
    {
     "at": 10.69,
     "say": "For each product, say whether all of it arrived, only part of it, or none. If you are not sure yet, leave it for later.",
     "img": "web-39b318061c.webp",
     "spot": [ 31.56, 37.53, 36.88, 32.83]
    },
    {
     "at": 18.16,
     "say": "Then click Confirm. Only what arrived is added to your stock.",
     "img": "web-39b318061c.webp",
     "spot": [ 57.3, 71.15, 11.14, 6.05]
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
     "img": "phone-2dfff58263.webp",
     "spot": [ 39.54, 91.67, 20.92, 8.08]
    },
    {
     "at": 8.87,
     "say": "Check the goods. Then tap What arrived.",
     "img": "phone-41967b38f3.webp",
     "spot": [ 5.13, 80.71, 33.54, 5.9]
    },
    {
     "at": 11.72,
     "say": "For each product, say whether all of it arrived, only part of it, or none. If you are not sure yet, leave it for later.",
     "img": "phone-e16b641aeb.webp",
     "spot": [ 5.13, 36.09, 89.74, 35.51]
    },
    {
     "at": 19.19,
     "say": "Then tap Confirm. Only what arrived is added to your stock.",
     "img": "phone-e16b641aeb.webp",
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
     "img": "web-fcd13c1f47.webp",
     "spot": [ 73.99, 6.82, 12.26, 6.58]
    },
    {
     "at": 6.28,
     "say": "If a colleague already ordered them, the order is at the top. Confirm it there, so nothing is added twice.",
     "img": "web-006bb04e4e.webp",
     "spot": [ 25.31, 17.16, 49.38, 13.42]
    },
    {
     "at": 13.24,
     "say": "If not, choose the product, the quantity and the cost. Then click Add to stock. The stock goes up at once.",
     "img": "web-88631caec9.webp",
     "spot": [ 62.23, 89.4, 12.46, 7.11]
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
     "img": "phone-19ca4f5933.webp",
     "spot": [ 17.18, 25.26, 15.9, 7.44]
    },
    {
     "at": 5.62,
     "say": "If a colleague already ordered them, the order is at the top. Confirm it there, so nothing is added twice.",
     "img": "phone-4ad949ecbb.webp",
     "spot": [ 5.13, 15.8, 89.74, 15.64]
    },
    {
     "at": 12.58,
     "say": "If not, choose the product, the quantity and the cost. Then tap Add to stock. The stock goes up at once.",
     "img": "phone-3fc4bbea27.webp",
     "spot": [ 53.97, 89.64, 40.9, 6.92]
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
     "img": "web-4c4b7ff5b9.webp",
     "spot": [ 21.48, 14.53, 19.28, 11.54]
    },
    {
     "at": 8.17,
     "say": "To count, click Start Counting. Type what you find, in any unit: pieces, nets or boxes.",
     "img": "web-2d2a9fafd9.webp",
     "spot": [ 22.5, 45.63, 36.41, 8.68]
    },
    {
     "at": 14.42,
     "say": "If a product has batches bought at different prices, say how much of each batch is left. The app suggests the split for you.",
     "img": "web-2d2a9fafd9.webp",
     "spot": [ 22.5, 54.57, 36.41, 17.63]
    },
    {
     "at": 22.42,
     "say": "When you finish, click Review variance.",
     "img": "web-2d2a9fafd9.webp",
     "spot": [ 21.48, 87.5, 77.03, 11.05]
    },
    {
     "at": 25.19,
     "say": "The variance report compares what the app expected with what you counted. Red is missing stock, and green is extra.",
     "img": "web-ef3d1c759e.webp",
     "spot": [ 21.64, 48.52, 56.72, 11.45]
    },
    {
     "at": 32.83,
     "say": "If it is right, click Update stock. Your stock now matches your count.",
     "img": "web-d1484cd424.webp",
     "spot": [ 68.33, 67.73, 10.1, 6.05]
    },
    {
     "at": 37.59,
     "say": "The report is kept here, and you can download it at any time.",
     "img": "web-2f78b5c9fe.webp",
     "spot": [ 65.88, 64.05, 12.56, 6.58]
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
     "img": "phone-19ca4f5933.webp",
     "spot": [ 1.79, 32.95, 96.41, 14.1]
    },
    {
     "at": 9.97,
     "say": "Tap Count. Then type what you find, in any unit: pieces, nets or boxes.",
     "img": "phone-5cf01b2cea.webp",
     "spot": [ 5.13, 44.42, 89.74, 8.46]
    },
    {
     "at": 15.5,
     "say": "If a product has batches bought at different prices, say how much of each batch is left. The app suggests the split for you.",
     "img": "phone-5cf01b2cea.webp",
     "spot": [ 5.13, 53.14, 89.74, 17.18]
    },
    {
     "at": 23.5,
     "say": "When you finish, tap Review variance.",
     "img": "phone-5cf01b2cea.webp",
     "spot": [ 1.79, 79.62, 96.41, 10.77]
    },
    {
     "at": 26.25,
     "say": "The variance report compares what the app expected with what you counted. Red is missing stock, and green is extra.",
     "img": "phone-1119a3dea6.webp",
     "spot": [ 5.38, 49.58, 94.1, 11.15]
    },
    {
     "at": 33.89,
     "say": "If it is right, tap Update stock. Your stock now matches your count.",
     "img": "phone-1119a3dea6.webp",
     "spot": [ 50, 68.3, 44.87, 5.9]
    },
    {
     "at": 38.61,
     "say": "The report is kept here, and you can download it at any time.",
     "img": "phone-6318ebd2f8.webp",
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
     "img": "web-59ca742a63.webp",
     "spot": [ 88.07, 6.82, 10.44, 6.58]
    },
    {
     "at": 5.96,
     "say": "Choose the product, the quantity and the reason. The loss is taken off your profit, so your figures stay true.",
     "img": "web-4e5f51825a.webp",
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
     "img": "phone-ba1748f4eb.webp",
     "spot": [ 32.56, 24.74, 15.9, 7.44]
    },
    {
     "at": 4.91,
     "say": "Choose the product, the quantity and the reason. The loss is taken off your profit, so your figures stay true.",
     "img": "phone-39e9b33bda.webp",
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
     "img": "web-5d9fcb5c69.webp",
     "spot": [ 86.81, 0.71, 11.71, 6.58]
    },
    {
     "at": 8.23,
     "say": "Type the collection, the expenses, the debts paid, and what was left unpaid. If you like, click Use app figures, and the app fills in what it knows.",
     "img": "web-f0764e2d94.webp",
     "spot": [ 31.64, 28.82, 36.72, 31.71]
    },
    {
     "at": 17.65,
     "say": "Outstanding debts is worked out for you: the last total, plus unpaid, minus debts paid. You can type over it.",
     "img": "web-f0764e2d94.webp",
     "spot": [ 31.64, 59.21, 36.72, 9.34]
    },
    {
     "at": 25.16,
     "say": "Check the cash in hand, then click Save day.",
     "img": "web-f0764e2d94.webp",
     "spot": [ 31.56, 82.63, 36.88, 7.63]
    },
    {
     "at": 28.31,
     "say": "Every day is in this table. Click a heading to sort it.",
     "img": "web-4b16180e0e.webp",
     "spot": [ 21.56, 29.11, 76.88, 60.92]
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
     "img": "phone-f87151c1aa.webp",
     "spot": [ 82.31, 21.15, 15.9, 7.44]
    },
    {
     "at": 7.55,
     "say": "Type the collection, the expenses, the debts paid, and what was left unpaid. If you like, tap Use app figures, and the app fills in what it knows.",
     "img": "phone-72e34b01a4.webp",
     "spot": [ 5.38, 27.31, 89.23, 35]
    },
    {
     "at": 17,
     "say": "Outstanding debts is worked out for you: the last total, plus unpaid, minus debts paid. You can type over it.",
     "img": "phone-72e34b01a4.webp",
     "spot": [ 5.38, 61.03, 89.23, 9.1]
    },
    {
     "at": 24.5,
     "say": "Check the cash in hand, then tap Save day.",
     "img": "phone-72e34b01a4.webp",
     "spot": [ 5.13, 83.85, 89.74, 7.44]
    },
    {
     "at": 27.64,
     "say": "Every day is in this table. Slide it to the left to see more, and tap a heading to sort it.",
     "img": "phone-ae0ff80507.webp",
     "spot": [ 2.05, 28.85, 97.44, 59.36]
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
     "img": "web-46b7845b91.webp",
     "spot": [ 40.73, 14.21, 57.78, 11.54]
    },
    {
     "at": 6.77,
     "say": "These are the same figures as in the Daily Record. To add a day, click here, type the expenses, and save.",
     "img": "web-46b7845b91.webp",
     "spot": [ 86.27, 0.71, 12.24, 6.58]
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
     "img": "phone-39995600f5.webp",
     "spot": [ 1.79, 46.28, 47.95, 28.46]
    },
    {
     "at": 6.63,
     "say": "These are the same figures as in the Daily Record. To add a day, tap here, type the expenses, and save.",
     "img": "phone-39995600f5.webp",
     "spot": [ 17.18, 24.23, 15.9, 7.44]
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
     "img": "web-5cf154a8f0.webp",
     "spot": [ 21.48, 8.74, 60.47, 6.05]
    },
    {
     "at": 7.86,
     "say": "Click a sale to see what was sold.",
     "img": "web-5cf154a8f0.webp",
     "spot": [ 21.56, 18.16, 76.88, 18.88]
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
     "img": "phone-8c20371540.webp",
     "spot": [ 1.79, 14.36, 96.41, 10.51]
    },
    {
     "at": 7.82,
     "say": "Tap a sale to see what was sold.",
     "img": "phone-8c20371540.webp",
     "spot": [ 2.05, 41.79, 95.9, 17.82]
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
     "img": "web-4d808d1d23.webp",
     "spot": [ 21.56, 18.68, 76.88, 27.43]
    },
    {
     "at": 5.04,
     "say": "Click a customer to see what they owe, their credit limit and their statement.",
     "img": "web-156fb3daaa.webp",
     "spot": [ 62.5, 11.45, 36.02, 9.21]
    },
    {
     "at": 9.62,
     "say": "When they pay, click Record payment.",
     "img": "web-156fb3daaa.webp",
     "spot": [ 61.56, 21.45, 12.37, 5.53]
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
     "img": "phone-31806de7c6.webp",
     "spot": [ 2.05, 41.79, 95.9, 26.15]
    },
    {
     "at": 4.91,
     "say": "Tap a customer to see what they owe, their credit limit and their statement.",
     "img": "phone-5b9fb8bba8.webp",
     "spot": [ 8.21, 11.15, 86.92, 8.97]
    },
    {
     "at": 9.55,
     "say": "When they pay, tap Record payment.",
     "img": "phone-5b9fb8bba8.webp",
     "spot": [ 5.13, 20.9, 40.6, 5.38]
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
     "img": "web-d3377127c8.webp",
     "spot": [ 21.48, 8.74, 25.7, 11.54]
    },
    {
     "at": 6.83,
     "say": "Click a supplier to see each bill, and what was paid.",
     "img": "web-da5c0c2816.webp",
     "spot": [ 59.61, 0.26, 40.23, 99.47]
    },
    {
     "at": 10.25,
     "say": "Click Pay, then type the amount: all of it, or only a part. Choose how you paid, and save. The oldest bills are paid first.",
     "img": "web-93282f056a.webp",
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
     "img": "phone-5fceb9b36e.webp",
     "spot": [ 1.79, 32.95, 96.41, 14.1]
    },
    {
     "at": 6.58,
     "say": "Tap a supplier to see each bill, and what was paid.",
     "img": "phone-e8e4a5c2d5.webp",
     "spot": [ 0.51, 0.26, 98.97, 99.49]
    },
    {
     "at": 9.99,
     "say": "Tap Pay, then type the amount: all of it, or only a part. Choose how you paid, and save. The oldest bills are paid first.",
     "img": "phone-9da591b418.webp",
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
     "img": "web-d257ed9a89.webp",
     "spot": [ 21.48, 19.05, 77.03, 32.11]
    },
    {
     "at": 6.16,
     "say": "Users and roles decides who can open each page, and each tab in it. For example, a cashier may only sell.",
     "img": "web-f59d35a14e.webp",
     "spot": [ 21.48, 0.26, 77.03, 99.47]
    },
    {
     "at": 13.86,
     "say": "Archive Now copies all your records to Google Sheets. Old records are removed only when the database is almost full.",
     "img": "web-d257ed9a89.webp",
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
     "img": "phone-3ce2bb077e.webp",
     "spot": [ 1.79, 22.95, 96.41, 67.69]
    },
    {
     "at": 5.86,
     "say": "Users and roles decides who can open each page, and each tab in it. For example, a cashier may only sell.",
     "img": "phone-aee671a004.webp",
     "spot": [ 1.79, 0.26, 96.41, 99.49]
    },
    {
     "at": 13.56,
     "say": "Archive Now, under More, copies all your records to Google Sheets. Old records are removed only when the database is almost full.",
     "img": "phone-1cd85c4686.webp",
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
     "img": "web-66a1412d08.webp",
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
     "img": "phone-c53d973281.webp",
     "spot": [ 65.38, 86.79, 29.74, 10.77]
    }
   ]
  }
 }
];
