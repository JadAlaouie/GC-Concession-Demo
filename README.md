# Grand Cinemas Concession Calculator (Static Web App)

This version is fully built with **HTML, CSS, and JavaScript** (no Streamlit).

## What It Solves

Simple and direct calculation:

- You enter available stock in **kg** for each ingredient (for example: popcorn seeds, oil, salt, sugar, cheese powder).
- You define ingredient usage in **grams per box** for:
  - Small popcorn
  - Medium popcorn
  - Large popcorn
- You enter the number of boxes for each size.
- The app calculates for every ingredient:
  - Needed quantity (kg)
  - Remaining quantity (kg)
  - Shortage / enough status

## Excel Upload

You can upload a new Excel file anytime.

Recommended format:

### Sheet 1: `Ingredients`

| Ingredient | Stock_kg | Small_g | Medium_g | Large_g |
|---|---:|---:|---:|---:|
| Popcorn Seeds | 10000 | 34 | 52 | 74 |
| Oil | 550 | 4 | 6 | 8 |

### Sheet 2: `Plan`

| Small_boxes | Medium_boxes | Large_boxes |
|---:|---:|---:|
| 1200 | 900 | 500 |

The app also supports common column variations like `material`, `quantity`, `size`, `boxes`.

## Run Locally

No build step is required.

1. Open [index.html](C:/Users/Jad Alaouie/Desktop/Concession/index.html) directly in browser, or
2. Serve with a simple static server.

Example (Python):

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Files

- [index.html](C:/Users/Jad Alaouie/Desktop/Concession/index.html)
- [styles.css](C:/Users/Jad Alaouie/Desktop/Concession/styles.css)
- [script.js](C:/Users/Jad Alaouie/Desktop/Concession/script.js)
- [assets/grand_cinemas_logo.png](C:/Users/Jad Alaouie/Desktop/Concession/assets/grand_cinemas_logo.png)
