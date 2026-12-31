// The spoken tutorial: words, pictures, voice files and what each sentence lights up.
// The pictures use sample data. Files are in the "tutorial" folder of the GitHub code repository.
import type { Step } from '../components/TutorialPlayer';

export const TUTORIAL_MEDIA = 'https://cdn.jsdelivr.net/gh/HisExcellencyz/zite-vape-pos-code@80d9ba923fe49c442d6937b9514a52cca25e2bb2/tutorial/uptown/';
export const STEPS: Step[] = [
 {
  "id": "welcome",
  "title": "Getting started",
  "web": {
   "audio": "web-welcome-66f04986.mp3",
   "seconds": 28.94,
   "beats": [
    {
     "at": 0.25,
     "say": "Welcome to the Uptown and Drinks O’clock app. This short tutorial shows you how to sell, record money and manage your stock.",
     "img": "web-525ba9da1c.webp"
    },
    {
     "at": 8.06,
     "say": "This panel on the left is the menu. Click a name to open that page.",
     "img": "web-b56cc505ed.webp",
     "spot": [ 0.49, 19.08, 19.53, 65.03]
    },
    {
     "at": 12.82,
     "say": "Click Collapse menu to see icons only. This gives you more space, and the logo becomes the small square one.",
     "img": "web-b56cc505ed.webp",
     "spot": [ 1.37, 13.16, 17.77, 5.76]
    },
    {
     "at": 20.15,
     "say": "Click the same button again to bring back the names.",
     "img": "web-ac3c52f4cb.webp",
     "spot": [ 1.37, 10.69, 4, 5.76]
    },
    {
     "at": 23.55,
     "say": "The logo shows which outlet you are working in. Click it to switch to the other outlet.",
     "img": "web-b41276139c.webp",
     "spot": [ 1.36, 12.18, 19.53, 22.57]
    }
   ]
  },
  "phone": {
   "audio": "phone-welcome-56b6a56e.mp3",
   "seconds": 28.95,
   "beats": [
    {
     "at": 0.25,
     "say": "Welcome to the Uptown and Drinks O’clock app. This short tutorial shows you how to sell, record money and manage your stock.",
     "img": "phone-904479a54f.webp"
    },
    {
     "at": 8.06,
     "say": "The main pages are at the bottom of the screen. Tap an icon to open its page.",
     "img": "phone-3a0c0b248a.webp",
     "spot": [ 0.51, 91.54, 98.97, 8.21]
    },
    {
     "at": 13.4,
     "say": "Tap More to find everything else, such as Expenses, Customers and Suppliers.",
     "img": "phone-ca0d04e181.webp",
     "spot": [ 78.33, 92.15, 21.03, 7.6]
    },
    {
     "at": 18.84,
     "say": "Tap any of these to open it. The Tutorial is always the last one.",
     "img": "phone-7491ec9f06.webp",
     "spot": [ 0.51, 55.19, 98.97, 44.55]
    },
    {
     "at": 23.55,
     "say": "The logo shows which outlet you are working in. Tap it to switch to the other outlet.",
     "img": "phone-41000a9f52.webp",
     "spot": [ 1.67, 6.6, 64.1, 21.99]
    }
   ]
  }
 },
 {
  "id": "dashboard",
  "title": "Dashboard",
  "area": "reports",
  "web": {
   "audio": "web-dashboard-c7b8d233.mp3",
   "seconds": 18.27,
   "beats": [
    {
     "at": 0.25,
     "say": "The Dashboard shows how this outlet is doing: total sales, profit or loss, expenses and the value of your stock.",
     "img": "web-e7b227e537.webp",
     "spot": [ 21, 13.15, 77.64, 14.41]
    },
    {
     "at": 8.2,
     "say": "Click the calendar to choose the dates.",
     "img": "web-5427f589cd.webp",
     "spot": [ 91.16, 2.97, 7.47, 5.76]
    },
    {
     "at": 10.71,
     "say": "Below are your sales trend, your expenses and your best sellers. Each one can be shown as a chart or as a table.",
     "img": "web-5427f589cd.webp",
     "spot": [ 21, 29.2, 38.33, 45]
    }
   ]
  },
  "phone": {
   "audio": "phone-dashboard-ceb4651e.mp3",
   "seconds": 18.29,
   "beats": [
    {
     "at": 0.25,
     "say": "The Dashboard shows how this outlet is doing: total sales, profit or loss, expenses and the value of your stock.",
     "img": "phone-9bcddff169.webp",
     "spot": [ 1.6, 26.27, 96.79, 28.84]
    },
    {
     "at": 8.2,
     "say": "Tap the calendar to choose the dates.",
     "img": "phone-3dd2595385.webp",
     "spot": [ 1.6, 16.05, 28.36, 7.05]
    },
    {
     "at": 10.74,
     "say": "Below are your sales trend, your expenses and your best sellers. Each one can be shown as a chart or as a table.",
     "img": "phone-3dd2595385.webp",
     "spot": [ 1.6, 56.71, 96.79, 43.03]
    }
   ]
  }
 },
 {
  "id": "sell",
  "title": "Making a sale",
  "area": "pos",
  "web": {
   "audio": "web-sell-27c4b32b.mp3",
   "seconds": 33.95,
   "beats": [
    {
     "at": 0.25,
     "say": "To make a sale, open POS. Search for the product, or choose a category.",
     "img": "web-525ba9da1c.webp",
     "spot": [ 21, 29.26, 47.75, 11.18]
    },
    {
     "at": 5.79,
     "say": "Click a product to put it in the cart. Click again to add one more.",
     "img": "web-a518f6cd01.webp",
     "spot": [ 21, 41.1, 11.87, 37.58]
    },
    {
     "at": 10.03,
     "say": "Link the customer by typing a name or phone number. For a new customer, click Add Customer.",
     "img": "web-a518f6cd01.webp",
     "spot": [ 70.98, 10.82, 26.41, 5.76]
    },
    {
     "at": 16.29,
     "say": "Choose how the customer paid. Then, if you need to, change the delivery fee, give a discount or choose a rider.",
     "img": "web-a518f6cd01.webp",
     "spot": [ 70.68, 66.18, 26.99, 16.32]
    },
    {
     "at": 23.78,
     "say": "Click Checkout to finish. The stock goes down by itself.",
     "img": "web-a518f6cd01.webp",
     "spot": [ 77.49, 89.1, 20.18, 7.24]
    },
    {
     "at": 27.8,
     "say": "If the customer is not ready to pay, click Hold. The order waits for you under Pending Orders.",
     "img": "web-a518f6cd01.webp",
     "spot": [ 70.68, 89.1, 7, 7.24]
    }
   ]
  },
  "phone": {
   "audio": "phone-sell-00adb5c7.mp3",
   "seconds": 36.45,
   "beats": [
    {
     "at": 0.25,
     "say": "To make a sale, tap POS at the bottom. Search for the product, or choose a category.",
     "img": "phone-3e365c587d.webp",
     "spot": [ 1.6, 34.13, 96.79, 10.9]
    },
    {
     "at": 6.33,
     "say": "Tap a product to put it in the cart. Tap again to add one more. Then open the cart at the bottom.",
     "img": "phone-63ed436a81.webp",
     "spot": [ 1.6, 85.29, 96.79, 6.57]
    },
    {
     "at": 12.6,
     "say": "Link the customer by typing a name or phone number. For a new customer, tap Add Customer.",
     "img": "phone-46cea0592f.webp",
     "spot": [ 2.82, 20.54, 94.36, 5.61]
    },
    {
     "at": 18.89,
     "say": "Choose how the customer paid. Then, if you need to, change the delivery fee, give a discount or choose a rider.",
     "img": "phone-46cea0592f.webp",
     "spot": [ 1.86, 69.94, 96.28, 15.9]
    },
    {
     "at": 26.38,
     "say": "Tap Checkout to finish. The stock goes down by itself.",
     "img": "phone-46cea0592f.webp",
     "spot": [ 24.2, 92.26, 73.94, 7.05]
    },
    {
     "at": 30.37,
     "say": "If the customer is not ready to pay, tap Hold. The order waits for you under Pending Orders.",
     "img": "phone-46cea0592f.webp",
     "spot": [ 1.86, 92.26, 22.98, 7.05]
    }
   ]
  }
 },
 {
  "id": "income",
  "title": "Income",
  "area": "income",
  "web": {
   "audio": "web-income-d49bc396.mp3",
   "seconds": 10.12,
   "beats": [
    {
     "at": 0.25,
     "say": "Income keeps every sale. The other tabs show delivery fees and other income.",
     "img": "web-a351762971.webp",
     "spot": [ 21, 30.49, 27.99, 6.25]
    },
    {
     "at": 5.58,
     "say": "To find a sale, use the calendar, the search box or the sort list.",
     "img": "web-a351762971.webp",
     "spot": [ 24.22, 10.06, 28.27, 5.76]
    }
   ]
  },
  "phone": {
   "audio": "phone-income-d49bc396.mp3",
   "seconds": 10.12,
   "beats": [
    {
     "at": 0.25,
     "say": "Income keeps every sale. The other tabs show delivery fees and other income.",
     "img": "phone-fc43020df9.webp",
     "spot": [ 1.6, 81.09, 91.87, 6.09]
    },
    {
     "at": 5.58,
     "say": "To find a sale, use the calendar, the search box or the sort list.",
     "img": "phone-fc43020df9.webp",
     "spot": [ 1.6, 25.92, 79.49, 10.42]
    }
   ]
  }
 },
 {
  "id": "expenses",
  "title": "Expenses",
  "area": "expenses",
  "web": {
   "audio": "web-expenses-85920632.mp3",
   "seconds": 18.03,
   "beats": [
    {
     "at": 0.25,
     "say": "Expenses keeps what the business spends. Choose a tab: purchases, deductions, discounts, other expenses or petty cash.",
     "img": "web-203ee9ba28.webp",
     "spot": [ 21, 30.49, 46.35, 6.25]
    },
    {
     "at": 8.96,
     "say": "For rent, transport or electricity, open Other Expenses and click Add Expense.",
     "img": "web-8d88f0f4de.webp",
     "spot": [ 88.73, 3.22, 9.9, 5.26]
    },
    {
     "at": 14.9,
     "say": "Type what it was for and the amount, then save it.",
     "img": "web-117233f66e.webp",
     "spot": [ 33.2, 14.05, 33.59, 71.91]
    }
   ]
  },
  "phone": {
   "audio": "phone-expenses-a7e44d7a.mp3",
   "seconds": 19.35,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Expenses, to see what the business spends. Slide the tabs to see purchases, deductions, discounts, other expenses and petty cash.",
     "img": "phone-513c369720.webp",
     "spot": [ 1.6, 70.47, 96.79, 6.09]
    },
    {
     "at": 10.34,
     "say": "For rent, transport or electricity, open Other Expenses and tap Add Expense.",
     "img": "phone-70a2fda043.webp",
     "spot": [ 57.88, 16.18, 20.82, 7.05]
    },
    {
     "at": 16.21,
     "say": "Type what it was for and the amount, then save it.",
     "img": "phone-6e993c0a61.webp",
     "spot": [ 0.51, 12.8, 98.97, 74.39]
    }
   ]
  }
 },
 {
  "id": "buy",
  "title": "Buying stock",
  "area": "purchases",
  "web": {
   "audio": "web-buy-0508540c.mp3",
   "seconds": 16.52,
   "beats": [
    {
     "at": 0.25,
     "say": "To record stock you have bought, open Expenses and click Add Purchase.",
     "img": "web-9a71f9f1b9.webp",
     "spot": [ 88.44, 3.22, 10.19, 5.26]
    },
    {
     "at": 5.07,
     "say": "Choose the supplier and how you paid. Search for each product, then enter the quantity and what each one cost.",
     "img": "web-353a441a51.webp",
     "spot": [ 26.84, 18.5, 46.33, 34.51]
    },
    {
     "at": 12.45,
     "say": "Click Record Purchase. The quantities are added to your stock.",
     "img": "web-353a441a51.webp",
     "spot": [ 62.03, 83.54, 11.14, 5.76]
    }
   ]
  },
  "phone": {
   "audio": "phone-buy-3bc17cb2.mp3",
   "seconds": 16.48,
   "beats": [
    {
     "at": 0.25,
     "say": "To record stock you have bought, open Expenses and tap Add Purchase.",
     "img": "phone-513c369720.webp",
     "spot": [ 1.6, 23.04, 21.66, 7.05]
    },
    {
     "at": 5.07,
     "say": "Choose the supplier and how you paid. Search for each product, then enter the quantity and what each one cost.",
     "img": "phone-e9a1479d07.webp",
     "spot": [ 4.74, 17.37, 90.51, 38.91]
    },
    {
     "at": 12.45,
     "say": "Tap Record Purchase. The quantities are added to your stock.",
     "img": "phone-e9a1479d07.webp",
     "spot": [ 31.72, 87.95, 36.55, 5.61]
    }
   ]
  }
 },
 {
  "id": "petty",
  "title": "Petty cash",
  "area": "pettyCash",
  "web": {
   "audio": "web-petty-4fbb6a91.mp3",
   "seconds": 11.93,
   "beats": [
    {
     "at": 0.25,
     "say": "Petty Cash is the last tab in Expenses. Top Up adds money, and Withdraw records money taken out.",
     "img": "web-7d5ee84a40.webp",
     "spot": [ 82.72, 20.06, 15.91, 5.26]
    },
    {
     "at": 7.34,
     "say": "The balance is always here, so you can check it against the cash in the box.",
     "img": "web-7d5ee84a40.webp",
     "spot": [ 21, 25.98, 19.56, 8]
    }
   ]
  },
  "phone": {
   "audio": "phone-petty-4fbb6a91.mp3",
   "seconds": 11.93,
   "beats": [
    {
     "at": 0.25,
     "say": "Petty Cash is the last tab in Expenses. Top Up adds money, and Withdraw records money taken out.",
     "img": "phone-3a7afb5cfa.webp",
     "spot": [ 1.6, 37.11, 52.22, 5.13]
    },
    {
     "at": 7.34,
     "say": "The balance is always here, so you can check it against the cash in the box.",
     "img": "phone-3a7afb5cfa.webp",
     "spot": [ 1.6, 42.88, 48.72, 7.48]
    }
   ]
  }
 },
 {
  "id": "inventory",
  "title": "Inventory",
  "area": "inventory",
  "web": {
   "audio": "web-inventory-f59b50d2.mp3",
   "seconds": 24.34,
   "beats": [
    {
     "at": 0.25,
     "say": "Inventory lists every product. The tiles show the value of your stock, and how many products are running low.",
     "img": "web-42c739e9aa.webp",
     "spot": [ 21, 16.47, 62.15, 10.27]
    },
    {
     "at": 7.43,
     "say": "To add a product, click Add Product. Enter its name, SKU, cost price and selling price.",
     "img": "web-ee0ad0ae24.webp",
     "spot": [ 30.86, 13.16, 38.28, 73.68]
    },
    {
     "at": 14.29,
     "say": "Click Storages to see where the stock is kept.",
     "img": "web-42c739e9aa.webp",
     "spot": [ 80.65, 3.22, 8.45, 5.26]
    },
    {
     "at": 17.27,
     "say": "Use Transfer Stock to move products from one storage to another, for example from the office to a rider.",
     "img": "web-4e729f9121.webp",
     "spot": [ 55.24, 2.43, 10.51, 5.26]
    }
   ]
  },
  "phone": {
   "audio": "phone-inventory-8f28f853.mp3",
   "seconds": 24.19,
   "beats": [
    {
     "at": 0.25,
     "say": "Inventory lists every product. The tiles show the value of your stock, and how many products are running low.",
     "img": "phone-9005286285.webp",
     "spot": [ 1.6, 61.5, 96.79, 19.06]
    },
    {
     "at": 7.43,
     "say": "To add a product, tap Add Product. Enter its name, SKU, cost price and selling price.",
     "img": "phone-255b1aee64.webp",
     "spot": [ 0.51, 10.88, 98.97, 78.24]
    },
    {
     "at": 14.14,
     "say": "Tap Storages to see where the stock is kept.",
     "img": "phone-9005286285.webp",
     "spot": [ 76.29, 16.18, 16.71, 7.05]
    },
    {
     "at": 17.13,
     "say": "Use Transfer Stock to move products from one storage to another, for example from the office to a rider.",
     "img": "phone-c59b074f72.webp",
     "spot": [ 45.29, 13.29, 22.58, 7.05]
    }
   ]
  }
 },
 {
  "id": "orders",
  "title": "Purchase orders",
  "area": "purchaseOrders",
  "web": {
   "audio": "web-orders-ed52f735.mp3",
   "seconds": 22.41,
   "beats": [
    {
     "at": 0.25,
     "say": "Before a supplier delivers, make a purchase order, also called an LPO. In Expenses, click Purchase Orders, then New LPO.",
     "img": "web-b98d634615.webp",
     "spot": [ 90.29, 3.22, 8.34, 5.26]
    },
    {
     "at": 9.64,
     "say": "You can download it as a PDF or Excel file to send to the supplier.",
     "img": "web-b98d634615.webp",
     "spot": [ 90.16, 20.32, 5.18, 4.77]
    },
    {
     "at": 15.02,
     "say": "When the goods arrive, click Verify. Tick what came and enter the quantity received. It is then added to your stock.",
     "img": "web-027536b8e2.webp",
     "spot": [ 25, 30.21, 50, 39.57]
    }
   ]
  },
  "phone": {
   "audio": "phone-orders-e80ec6f5.mp3",
   "seconds": 25.2,
   "beats": [
    {
     "at": 0.25,
     "say": "Before a supplier delivers, make a purchase order, also called an LPO. In Expenses, tap Purchase Orders, then New LPO.",
     "img": "phone-336c441cf0.webp",
     "spot": [ 43.46, 16.18, 16.31, 7.05]
    },
    {
     "at": 9.51,
     "say": "Slide the list to the left for the buttons. You can download the order as a PDF or Excel file to send to the supplier.",
     "img": "phone-93980b18ff.webp",
     "spot": [ 88.76, 43.61, 9.29, 8.49]
    },
    {
     "at": 17.81,
     "say": "When the goods arrive, tap Verify. Tick what came and enter the quantity received. It is then added to your stock.",
     "img": "phone-457035389a.webp",
     "spot": [ 0.51, 28.56, 98.97, 42.88]
    }
   ]
  }
 },
 {
  "id": "customers",
  "title": "Customers",
  "area": "customers",
  "web": {
   "audio": "web-customers-027c916e.mp3",
   "seconds": 11.98,
   "beats": [
    {
     "at": 0.25,
     "say": "Customers keeps every customer, with their orders and what they have spent.",
     "img": "web-d33b40cd05.webp",
     "spot": [ 21.07, 19.7, 77.48, 20.95]
    },
    {
     "at": 4.84,
     "say": "Click Add Customer for a new one. The phone number is needed, because each number belongs to one customer.",
     "img": "web-7e25425a2f.webp",
     "spot": [ 33.2, 15.9, 33.59, 68.19]
    }
   ]
  },
  "phone": {
   "audio": "phone-customers-8ac49657.mp3",
   "seconds": 13.08,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Customers, to see every customer, with their orders and what they have spent.",
     "img": "phone-2151e538e1.webp",
     "spot": [ 1.86, 39.64, 97.63, 24.74]
    },
    {
     "at": 6.01,
     "say": "Tap Add Customer for a new one. The phone number is needed, because each number belongs to one customer.",
     "img": "phone-a285dfc9eb.webp",
     "spot": [ 0.51, 14.62, 98.97, 70.77]
    }
   ]
  }
 },
 {
  "id": "suppliers",
  "title": "Suppliers",
  "area": "suppliers",
  "web": {
   "audio": "web-suppliers-45ab9227.mp3",
   "seconds": 8.94,
   "beats": [
    {
     "at": 0.25,
     "say": "Suppliers shows what you have paid in advance, and the bills you still owe.",
     "img": "web-ce5f1038c2.webp",
     "spot": [ 21, 23.02, 15.45, 35.05]
    },
    {
     "at": 4.81,
     "say": "Click the wallet to add a deposit or a bill, or to pay a bill.",
     "img": "web-4a88811197.webp",
     "spot": [ 26.84, 48.49, 17.2, 5.26]
    }
   ]
  },
  "phone": {
   "audio": "phone-suppliers-74d82763.mp3",
   "seconds": 9.91,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Suppliers, to see what you have paid in advance, and the bills you still owe.",
     "img": "phone-d57a7307f8.webp",
     "spot": [ 1.6, 48.17, 48.24, 34.15]
    },
    {
     "at": 5.79,
     "say": "Tap the wallet to add a deposit or a bill, or to pay a bill.",
     "img": "phone-b53d1c7c82.webp",
     "spot": [ 4.74, 49.73, 56.44, 5.13]
    }
   ]
  }
 },
 {
  "id": "reports",
  "title": "Reports",
  "area": "dailyReports",
  "web": {
   "audio": "web-reports-48739995.mp3",
   "seconds": 7.46,
   "beats": [
    {
     "at": 0.25,
     "say": "In Reports, choose the days you want, then click Download PDF. Several days come as one file.",
     "img": "web-3d5e4e2717.webp",
     "spot": [ 21, 10.06, 53.52, 30.44]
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
     "img": "phone-a0f9fede8f.webp",
     "spot": [ 2.56, 18.93, 94.87, 39.04]
    }
   ]
  }
 },
 {
  "id": "settings",
  "title": "Settings and staff",
  "area": "settings",
  "web": {
   "audio": "web-settings-db75a9cf.mp3",
   "seconds": 18.93,
   "beats": [
    {
     "at": 0.25,
     "say": "Settings holds each outlet: its name, logos, delivery fee and commissions.",
     "img": "web-0d59862476.webp",
     "spot": [ 22.25, 34, 16.62, 20.69]
    },
    {
     "at": 5.67,
     "say": "Click Users to invite your staff, and to choose what each person can see and do.",
     "img": "web-0d59862476.webp",
     "spot": [ 91.61, 2.3, 7.02, 5.26]
    },
    {
     "at": 10.89,
     "say": "Archive Now copies all your records to Google Sheets. Old records are removed only when the database is almost full.",
     "img": "web-0d59862476.webp",
     "spot": [ 1.37, 82.8, 17.77, 6.25]
    }
   ]
  },
  "phone": {
   "audio": "phone-settings-94665c25.mp3",
   "seconds": 21.06,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Settings. Here is each outlet: its name, logos, delivery fee and commissions.",
     "img": "phone-42d5f21488.webp",
     "spot": [ 5.71, 56.21, 88.59, 16.79]
    },
    {
     "at": 6.87,
     "say": "Tap Users to invite your staff, and to choose what each person can see and do.",
     "img": "phone-42d5f21488.webp",
     "spot": [ 1.6, 15.57, 15.06, 7.05]
    },
    {
     "at": 12.18,
     "say": "Archive Now, under More, copies all your records to Google Sheets. Old records are removed only when the database is almost full.",
     "img": "phone-5874bacb35.webp",
     "spot": [ 4.49, 87.56, 30.13, 10.19]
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
     "img": "web-525ba9da1c.webp",
     "spot": [ 1.37, 73.28, 17.77, 5.32]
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
     "img": "phone-74ec01d264.webp",
     "spot": [ 65.38, 87.56, 30.13, 10.19]
    }
   ]
  }
 }
];
