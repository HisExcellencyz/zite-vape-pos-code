# Sayari Matunda — Produce POS & Inventory

An internal point-of-sale and inventory tool for the Sayari Matunda Fruit Planet team (cashiers and managers).

- Cashiers sell fruit and vegetables by Box, Half-Box, Kg or Piece; stock is tracked in one base unit per product (kg, g or piece) and deducted automatically.
- Credit customers buy on store credit up to a set limit; repayments reduce their debt, and debt is aged (0–7, 8–15, 16–29, 30+ days).
- Deliveries are received at cost (weighted average), and spoiled produce is logged at cost.
- Managers see live P&L (revenue − cost of produce sold − spoilage), sales by unit type, low-stock alerts and debt aging.

Data lives in dedicated "Produce" tables, kept separate from the Uptown Drinks app in the same workspace. Prices are in KES.
