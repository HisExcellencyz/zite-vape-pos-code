// The spoken tutorial: words, pictures, voice files and what each sentence lights up.
// The pictures use sample data. Files are in the "tutorial" folder of the GitHub code repository.
import type { Step } from '../components/TutorialPlayer';

export const TUTORIAL_MEDIA = 'https://cdn.jsdelivr.net/gh/HisExcellencyz/zite-vape-pos-code@6f4b07b7028ec8e307ba644eea3c37d28d1e49de/tutorial/uptown/';
export const STEPS: Step[] = [
 {
  "id": "welcome",
  "title": "Getting started",
  "web": {
   "audio": "web-welcome-b8edc3bd.mp3",
   "seconds": 43.24,
   "beats": [
    {
     "at": 0.25,
     "say": "Welcome to the Uptown and Drinks O’clock app. This short tutorial shows you how to sell, record money and manage your stock.",
     "img": "web-f3c1f79065.webp"
    },
    {
     "at": 8.06,
     "say": "This panel on the left is the menu, in short groups. Click a name to open that page.",
     "img": "web-8e7057b3f8.webp",
     "spot": [ 0.49, 15.14, 19.53, 68.47]
    },
    {
     "at": 14,
     "say": "Click this button, at the bottom of the panel, to see icons only. This gives you more space, and the logo becomes the small square one.",
     "img": "web-8e7057b3f8.webp",
     "spot": [ 15.35, 90.82, 3.13, 5.26]
    },
    {
     "at": 22.52,
     "say": "Click the same button again to bring back the names.",
     "img": "web-b83569b309.webp",
     "spot": [ 1.81, 91.32, 3.13, 5.26]
    },
    {
     "at": 25.93,
     "say": "Some pages have tabs at the top. Finances, for example, has Income, Expenses and Purchase Orders. The top stays in place while you scroll, and so do the number tiles.",
     "img": "web-36b8b5f619.webp",
     "spot": [ 40.73, 0.65, 24.36, 6.74]
    },
    {
     "at": 37.86,
     "say": "The logo shows which outlet you are working in. Click it to switch to the other outlet.",
     "img": "web-1488c5e686.webp",
     "spot": [ 1.36, 14.18, 19.53, 22.57]
    }
   ]
  },
  "phone": {
   "audio": "phone-welcome-d2e5edff.mp3",
   "seconds": 41.01,
   "beats": [
    {
     "at": 0.25,
     "say": "Welcome to the Uptown and Drinks O’clock app. This short tutorial shows you how to sell, record money and manage your stock.",
     "img": "phone-e8fec8b682.webp"
    },
    {
     "at": 8.06,
     "say": "The main pages are at the bottom of the screen. Tap an icon to open its page.",
     "img": "phone-e8fec8b682.webp",
     "spot": [ 0.51, 91.54, 98.97, 8.21]
    },
    {
     "at": 13.4,
     "say": "Tap More to find the rest, such as Customers, Addresses and Settings.",
     "img": "phone-e8fec8b682.webp",
     "spot": [ 78.33, 92.15, 21.03, 7.6]
    },
    {
     "at": 18.24,
     "say": "Tap any of these to open it. The Tutorial is always the last one.",
     "img": "phone-951780a034.webp",
     "spot": [ 0.51, 55.19, 98.97, 44.55]
    },
    {
     "at": 22.95,
     "say": "Some pages have tabs at the top. Finances, for example, has Income, Expenses and Purchase Orders. The top stays in place while you scroll, and so do the search box and the dates.",
     "img": "phone-a4dfe56f0c.webp",
     "spot": [ 0.51, 7.05, 98.97, 6.57]
    },
    {
     "at": 35.61,
     "say": "The logo shows which outlet you are working in. Tap it to switch to the other outlet.",
     "img": "phone-80b8874a00.webp",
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
     "img": "web-8ef775b088.webp",
     "spot": [ 21, 8.71, 77.64, 14.41]
    },
    {
     "at": 8.2,
     "say": "Click the calendar to choose the dates.",
     "img": "web-de094641c0.webp",
     "spot": [ 90.93, 1.15, 7.7, 5.76]
    },
    {
     "at": 10.71,
     "say": "Below are your sales trend, your expenses and your best sellers. Each one can be shown as a chart or as a table.",
     "img": "web-de094641c0.webp",
     "spot": [ 21, 26.08, 38.33, 45]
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
     "img": "phone-6418af917f.webp",
     "spot": [ 1.6, 25.1, 96.79, 28.84]
    },
    {
     "at": 8.2,
     "say": "Tap the calendar to choose the dates.",
     "img": "phone-6418af917f.webp",
     "spot": [ 1.6, 13.43, 24.51, 5.61]
    },
    {
     "at": 10.74,
     "say": "Below are your sales trend, your expenses and your best sellers. Each one can be shown as a chart or as a table.",
     "img": "phone-6418af917f.webp",
     "spot": [ 1.6, 55.54, 96.79, 43.85]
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
   "seconds": 9.49,
   "beats": [
    {
     "at": 0.25,
     "say": "Open the Dashboard and click the Reports tab. Choose the days you want, then click Download PDF. Several days come as one file.",
     "img": "web-67bb9b103a.webp",
     "spot": [ 21, 10.49, 53.52, 30.44]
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
     "img": "phone-7aaa4d4f17.webp",
     "spot": [ 2.56, 20.16, 94.87, 39.04]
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
   "seconds": 38.15,
   "beats": [
    {
     "at": 0.25,
     "say": "To make a sale, open POS. Search for the product, or choose a category.",
     "img": "web-4015a5202f.webp",
     "spot": [ 21, 31.9, 47.75, 10.69]
    },
    {
     "at": 5.79,
     "say": "Click a product to put it in the cart. Click again to add one more.",
     "img": "web-ee9b13610d.webp",
     "spot": [ 21, 42.75, 11.87, 37.58]
    },
    {
     "at": 10.03,
     "say": "Link the customer by typing a name or phone number. For a new customer, click Add Customer.",
     "img": "web-ee5948aaaf.webp",
     "spot": [ 70.98, 19, 26.41, 5.76]
    },
    {
     "at": 16.29,
     "say": "Choose how the customer paid. Then, if you need to, change the delivery fee, give a discount or choose a rider. Each rider brings their own fee, and you can still change it.",
     "img": "web-ae883f00a5.webp",
     "spot": [ 70.68, 62.45, 26.99, 26.58]
    },
    {
     "at": 27.99,
     "say": "Click Checkout to finish. The stock goes down by itself.",
     "img": "web-51590a20da.webp",
     "spot": [ 77.49, 89.1, 20.18, 7.24]
    },
    {
     "at": 32.01,
     "say": "If the customer is not ready to pay, click Hold. The order waits for you under Pending Orders.",
     "img": "web-51590a20da.webp",
     "spot": [ 70.68, 89.1, 7, 7.24]
    }
   ]
  },
  "phone": {
   "audio": "phone-sell-00adb5c7.mp3",
   "seconds": 40.65,
   "beats": [
    {
     "at": 0.25,
     "say": "To make a sale, tap POS at the bottom. Search for the product, or choose a category.",
     "img": "phone-e8fec8b682.webp",
     "spot": [ 1.6, 8.01, 55.1, 32.18]
    },
    {
     "at": 6.33,
     "say": "Tap a product to put it in the cart. Tap again to add one more. Then open the cart at the bottom.",
     "img": "phone-76cb3dd6ce.webp",
     "spot": [ 1.6, 85.29, 96.79, 6.57]
    },
    {
     "at": 12.6,
     "say": "Link the customer by typing a name or phone number. For a new customer, tap Add Customer.",
     "img": "phone-7d0c0e28b1.webp",
     "spot": [ 2.82, 20.54, 94.36, 5.61]
    },
    {
     "at": 18.89,
     "say": "Choose how the customer paid. Then, if you need to, change the delivery fee, give a discount or choose a rider. Each rider brings their own fee, and you can still change it.",
     "img": "phone-7233238c27.webp",
     "spot": [ 1.86, 66.3, 96.28, 25.9]
    },
    {
     "at": 30.59,
     "say": "Tap Checkout to finish. The stock goes down by itself.",
     "img": "phone-7233238c27.webp",
     "spot": [ 24.2, 92.26, 73.94, 7.05]
    },
    {
     "at": 34.58,
     "say": "If the customer is not ready to pay, tap Hold. The order waits for you under Pending Orders.",
     "img": "phone-7233238c27.webp",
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
   "seconds": 12.3,
   "beats": [
    {
     "at": 0.25,
     "say": "Click Income, under Finances, to see every sale. The smaller tabs show delivery fees and other income.",
     "img": "web-36b8b5f619.webp",
     "spot": [ 21, 28.64, 27.99, 6.25]
    },
    {
     "at": 7.76,
     "say": "To find a sale, use the calendar, the search box or the sort list.",
     "img": "web-36b8b5f619.webp",
     "spot": [ 24.22, 8.71, 28.27, 5.76]
    }
   ]
  },
  "phone": {
   "audio": "phone-income-d49bc396.mp3",
   "seconds": 12.33,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap Finances, then Income, to see every sale. The smaller tabs show delivery fees and other income.",
     "img": "phone-a4dfe56f0c.webp",
     "spot": [ 1.6, 72.83, 91.87, 6.09]
    },
    {
     "at": 7.78,
     "say": "To find a sale, use the calendar, the search box or the sort list.",
     "img": "phone-a4dfe56f0c.webp",
     "spot": [ 1.6, 13.43, 96.79, 5.61]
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
   "seconds": 19.93,
   "beats": [
    {
     "at": 0.25,
     "say": "Click Expenses, under Finances, to see what the business spends. Choose a smaller tab: purchases, deductions, discounts, other expenses or petty cash.",
     "img": "web-3589d51347.webp",
     "spot": [ 21, 28.64, 46.35, 6.25]
    },
    {
     "at": 10.86,
     "say": "For rent, transport or electricity, open Other Expenses and click Add Expense.",
     "img": "web-9750ace76b.webp",
     "spot": [ 88.73, 1.39, 9.9, 5.26]
    },
    {
     "at": 16.8,
     "say": "Type what it was for and the amount, then save it.",
     "img": "web-129ace0d74.webp",
     "spot": [ 33.2, 14.05, 33.59, 71.91]
    }
   ]
  },
  "phone": {
   "audio": "phone-expenses-a7e44d7a.mp3",
   "seconds": 20.39,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap Finances, then Expenses, to see what the business spends. Slide the smaller tabs to see purchases, deductions, discounts, other expenses and petty cash.",
     "img": "phone-2239594cee.webp",
     "spot": [ 1.6, 55.19, 96.79, 6.09]
    },
    {
     "at": 11.39,
     "say": "For rent, transport or electricity, open Other Expenses and tap Add Expense.",
     "img": "phone-7cb670cef1.webp",
     "spot": [ 77.58, 20.29, 20.82, 7.05]
    },
    {
     "at": 17.26,
     "say": "Type what it was for and the amount, then save it.",
     "img": "phone-5738fbbadf.webp",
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
   "seconds": 22.25,
   "beats": [
    {
     "at": 0.25,
     "say": "To record stock you have bought, open Expenses, under Finances, and click Add Purchase.",
     "img": "web-3589d51347.webp",
     "spot": [ 88.44, 1.39, 10.19, 5.26]
    },
    {
     "at": 6.46,
     "say": "Choose the supplier and how you paid. Search for each product, then enter the quantity and what each one cost.",
     "img": "web-f03604139a.webp",
     "spot": [ 26.84, 15.23, 46.33, 34.51]
    },
    {
     "at": 13.84,
     "say": "If you paid a courier, add the fee here. It is counted in the total.",
     "img": "web-0adb3720f7.webp",
     "spot": [ 26.84, 70.15, 46.33, 9.46]
    },
    {
     "at": 18.18,
     "say": "Click Record Purchase. The quantities are added to your stock.",
     "img": "web-705701c482.webp",
     "spot": [ 62.03, 89.72, 11.14, 5.76]
    }
   ]
  },
  "phone": {
   "audio": "phone-buy-3bc17cb2.mp3",
   "seconds": 22.13,
   "beats": [
    {
     "at": 0.25,
     "say": "To record stock you have bought, tap Finances, then Expenses. Then tap Add Purchase.",
     "img": "phone-2239594cee.webp",
     "spot": [ 76.74, 20.29, 21.66, 7.05]
    },
    {
     "at": 6.38,
     "say": "Choose the supplier and how you paid. Search for each product, then enter the quantity and what each one cost.",
     "img": "phone-523dfc1e53.webp",
     "spot": [ 4.74, 17.37, 90.51, 38.91]
    },
    {
     "at": 13.75,
     "say": "If you paid a courier, add the fee here. It is counted in the total.",
     "img": "phone-0c387aa1d9.webp",
     "spot": [ 4.74, 78.09, 90.51, 9.21]
    },
    {
     "at": 18.1,
     "say": "Tap Record Purchase. The quantities are added to your stock.",
     "img": "phone-8a0ad4031f.webp",
     "spot": [ 31.72, 89.86, 36.55, 5.61]
    }
   ]
  }
 },
 {
  "id": "petty",
  "title": "Petty cash",
  "area": "pettyCash",
  "web": {
   "audio": "phone-petty-4fbb6a91.mp3",
   "seconds": 12.93,
   "beats": [
    {
     "at": 0.25,
     "say": "Petty Cash is the last of the smaller tabs in Expenses. Top Up adds money, and Withdraw records money taken out.",
     "img": "web-9f5c496214.webp",
     "spot": [ 82.72, 27.46, 15.91, 5.26]
    },
    {
     "at": 8.34,
     "say": "The balance is always here, so you can check it against the cash in the box.",
     "img": "web-9f5c496214.webp",
     "spot": [ 21, 8.71, 19.47, 8.88]
    }
   ]
  },
  "phone": {
   "audio": "phone-orders-e80ec6f5.mp3",
   "seconds": 12.93,
   "beats": [
    {
     "at": 0.25,
     "say": "Petty Cash is the last of the smaller tabs in Expenses. Top Up adds money, and Withdraw records money taken out.",
     "img": "phone-a82da24d7e.webp",
     "spot": [ 1.6, 35.45, 52.22, 5.13]
    },
    {
     "at": 8.34,
     "say": "The balance is always here, so you can check it against the cash in the box.",
     "img": "phone-a82da24d7e.webp",
     "spot": [ 1.6, 41.22, 48.72, 7.77]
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
   "seconds": 29.85,
   "beats": [
    {
     "at": 0.25,
     "say": "Before a supplier delivers, make a purchase order, also called an LPO. Click Purchase Orders, under Finances, then New LPO.",
     "img": "web-f2d29728e8.webp",
     "spot": [ 90.29, 1.39, 8.34, 5.26]
    },
    {
     "at": 9.83,
     "say": "Choose the supplier and the products. If there is a courier fee, add it here, so the order shows the full cost.",
     "img": "web-5b2d39698a.webp",
     "spot": [ 18.63, 59.22, 20.65, 9.46]
    },
    {
     "at": 17.07,
     "say": "You can download it as a PDF or Excel file to send to the supplier.",
     "img": "web-f2d29728e8.webp",
     "spot": [ 90.16, 17.66, 5.18, 4.77]
    },
    {
     "at": 22.46,
     "say": "When the goods arrive, click Verify. Tick what came and enter the quantity received. It is then added to your stock.",
     "img": "web-08c7ebe394.webp",
     "spot": [ 25, 30.21, 50, 39.57]
    }
   ]
  },
  "phone": {
   "audio": "phone-customers-8ac49657.mp3",
   "seconds": 32.67,
   "beats": [
    {
     "at": 0.25,
     "say": "Before a supplier delivers, make a purchase order, also called an LPO. Tap Finances, then Purchase Orders, then New LPO.",
     "img": "phone-e66a2a24e9.webp",
     "spot": [ 82.09, 20.06, 16.31, 7.05]
    },
    {
     "at": 9.73,
     "say": "Choose the supplier and the products. If there is a courier fee, add it here, so the order shows the full cost.",
     "img": "phone-2ffe4c6264.webp",
     "spot": [ 4.74, 61.92, 90.51, 9.21]
    },
    {
     "at": 16.97,
     "say": "Slide the list to the left for the buttons. You can download the order as a PDF or Excel file to send to the supplier.",
     "img": "phone-793c6cab2a.webp",
     "spot": [ 88.73, 45.8, 9.29, 8.49]
    },
    {
     "at": 25.28,
     "say": "When the goods arrive, tap Verify. Tick what came and enter the quantity received. It is then added to your stock.",
     "img": "phone-3eaa3da986.webp",
     "spot": [ 0.51, 28.56, 98.97, 42.88]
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
   "seconds": 26.36,
   "beats": [
    {
     "at": 0.25,
     "say": "In Inventory, the Products tab lists every product. The tiles show the value of your stock, and how many products are running low.",
     "img": "web-850c989a1f.webp",
     "spot": [ 21, 14.33, 62.12, 11.34]
    },
    {
     "at": 8.85,
     "say": "To add a product, click Add Product. Enter its name, SKU, cost price and selling price.",
     "img": "web-43cbc84c08.webp",
     "spot": [ 30.86, 13.16, 38.28, 73.68]
    },
    {
     "at": 15.71,
     "say": "Click the Storages tab to see where the stock is kept.",
     "img": "web-850c989a1f.webp",
     "spot": [ 57.21, 0.65, 7.32, 6.74]
    },
    {
     "at": 19.29,
     "say": "Use Transfer Stock to move products from one storage to another, for example from the office to a rider.",
     "img": "web-03c0b2f0dc.webp",
     "spot": [ 55.24, 7.03, 10.51, 5.26]
    }
   ]
  },
  "phone": {
   "audio": "phone-inventory-8f28f853.mp3",
   "seconds": 26.35,
   "beats": [
    {
     "at": 0.25,
     "say": "In Inventory, the Products tab lists every product. The tiles show the value of your stock, and how many products are running low.",
     "img": "phone-1defc5b40a.webp",
     "spot": [ 1.6, 41.92, 96.79, 19.64]
    },
    {
     "at": 8.85,
     "say": "To add a product, tap Add Product. Enter its name, SKU, cost price and selling price.",
     "img": "phone-55871490c1.webp",
     "spot": [ 0.51, 10.88, 98.97, 78.24]
    },
    {
     "at": 15.56,
     "say": "Tap the Storages tab to see where the stock is kept.",
     "img": "phone-1defc5b40a.webp",
     "spot": [ 65.06, 7.05, 34.42, 6.57]
    },
    {
     "at": 19.28,
     "say": "Use Transfer Stock to move products from one storage to another, for example from the office to a rider.",
     "img": "phone-3063226a04.webp",
     "spot": [ 1.6, 22.95, 22.58, 7.05]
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
   "seconds": 13.46,
   "beats": [
    {
     "at": 0.25,
     "say": "Click Customers, under People, to see every customer, with their orders and what they have spent.",
     "img": "web-c40856f8e5.webp",
     "spot": [ 21.07, 17.56, 77.48, 20.95]
    },
    {
     "at": 6.32,
     "say": "Click Add Customer for a new one. The phone number is needed, because each number belongs to one customer.",
     "img": "web-9c5439574a.webp",
     "spot": [ 33.2, 15.9, 33.59, 68.19]
    }
   ]
  },
  "phone": {
   "audio": "phone-suppliers-74d82763.mp3",
   "seconds": 13.08,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Customers, to see every customer, with their orders and what they have spent.",
     "img": "phone-8e267c3223.webp",
     "spot": [ 1.86, 36.28, 97.63, 24.74]
    },
    {
     "at": 6.01,
     "say": "Tap Add Customer for a new one. The phone number is needed, because each number belongs to one customer.",
     "img": "phone-e6949cedd9.webp",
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
   "seconds": 10.21,
   "beats": [
    {
     "at": 0.25,
     "say": "Click Suppliers, under People, to see what you have paid in advance, and the bills you still owe.",
     "img": "web-54d18338e9.webp",
     "spot": [ 21, 20.88, 15.45, 35.05]
    },
    {
     "at": 6.08,
     "say": "Click the wallet to add a deposit or a bill, or to pay a bill.",
     "img": "web-c1e156777c.webp",
     "spot": [ 26.84, 48.49, 17.2, 5.26]
    }
   ]
  },
  "phone": {
   "audio": "phone-suppliers-2ca03e82a6.mp3",
   "seconds": 9.91,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Suppliers, to see what you have paid in advance, and the bills you still owe.",
     "img": "phone-f4989b491f.webp",
     "spot": [ 1.6, 44.81, 48.24, 34.15]
    },
    {
     "at": 5.79,
     "say": "Tap the wallet to add a deposit or a bill, or to pay a bill.",
     "img": "phone-28fe6e3029.webp",
     "spot": [ 4.74, 49.73, 56.44, 5.13]
    }
   ]
  }
 },
 {
  "id": "addresses",
  "title": "Addresses",
  "area": "addresses",
  "web": {
   "audio": "web-petty-4fbb6a91.mp3",
   "seconds": 6.95,
   "beats": [
    {
     "at": 0.25,
     "say": "Click Addresses, under People, for your saved locations on a map, and a map of where your deliveries go.",
     "img": "web-c40856f8e5.webp",
     "spot": [ 1.37, 63.21, 17.77, 5.72]
    }
   ]
  },
  "phone": {
   "audio": "phone-addresses-cf4fff88.mp3",
   "seconds": 6.78,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Addresses, for your saved locations on a map, and a map of where your deliveries go.",
     "img": "phone-76c76a0747.webp",
     "spot": [ 65.38, 66.86, 30.13, 10.19]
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
   "seconds": 29.6,
   "beats": [
    {
     "at": 0.25,
     "say": "Settings holds each outlet: its name, logos, delivery fee and commissions.",
     "img": "web-67165e817c.webp",
     "spot": [ 22.25, 31.34, 16.62, 20.69]
    },
    {
     "at": 5.67,
     "say": "In the Delivery tab, give each rider a default fee. Click a fee to change it. The POS then fills it in when you choose that rider.",
     "img": "web-009c332aa8.webp",
     "spot": [ 37.38, 40.04, 16, 3.55]
    },
    {
     "at": 14.46,
     "say": "In Users and Roles, invite your staff, and choose which pages and tabs each person can see and use.",
     "img": "web-1aa31944de.webp",
     "spot": [ 49.47, 0.65, 21.01, 6.74]
    },
    {
     "at": 21.56,
     "say": "Archive Now copies all your records to Google Sheets. Old records are removed only when the database is almost full.",
     "img": "web-1aa31944de.webp",
     "spot": [ 1.37, 82.3, 17.77, 6.25]
    }
   ]
  },
  "phone": {
   "audio": "phone-settings-94665c25.mp3",
   "seconds": 31.67,
   "beats": [
    {
     "at": 0.25,
     "say": "Tap More, then Settings. Here is each outlet: its name, logos, delivery fee and commissions.",
     "img": "phone-0c382b60d2.webp",
     "spot": [ 5.71, 49.13, 88.59, 16.79]
    },
    {
     "at": 6.87,
     "say": "In the Delivery tab, give each rider a default fee. Tap a fee to change it. The POS then fills it in when you choose that rider.",
     "img": "phone-4fae8e8f3e.webp",
     "spot": [ 4.74, 38.13, 52.5, 3.46]
    },
    {
     "at": 15.68,
     "say": "In Users and Roles, invite your staff, and choose which pages and tabs each person can see and use.",
     "img": "phone-c63487a992.webp",
     "spot": [ 0.51, 7.05, 98.97, 6.57]
    },
    {
     "at": 22.79,
     "say": "Archive Now, under More, copies all your records to Google Sheets. Old records are removed only when the database is almost full.",
     "img": "phone-594dba0509.webp",
     "spot": [ 34.94, 77.21, 30.13, 10.19]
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
     "img": "web-4015a5202f.webp",
     "spot": [ 1.37, 76.43, 17.77, 5.72]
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
     "img": "phone-951780a034.webp",
     "spot": [ 4.49, 87.56, 30.13, 10.19]
    }
   ]
  }
 }
];
