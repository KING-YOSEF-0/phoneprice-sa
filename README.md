# PhonePrice.sa - Saudi Arabia's Best Mobile Price Website

A pure HTML/CSS/JavaScript website (no build step, GitHub Pages ready) that lets users browse, search, filter, compare and view detailed specs of 80+ popular phones in Saudi Arabia.

## Features
- 80+ phones across 12 brands (Apple, Samsung, Xiaomi, Honor, Huawei, Vivo, Oppo, Realme, OnePlus, Google, Motorola, Nothing)
- Live search, brand/price/RAM/storage/store filters, sort
- 3D tilt cards, parallax hero, particle background
- Add to compare (max 3) and favourites (LocalStorage)
- Phone detail page with EMI calculator, store price comparison, price history chart (Chart.js)
- Compare page with best-value highlighting
- Search history (last 5)
- Dark/Light theme toggle
- Fully responsive (mobile 2 cols, tablet 3, desktop 4)
- CSP, XSS-safe rendering (textContent), validated URL params

## Run locally
Just open `index.html` in any browser. No server needed.

## Deploy to GitHub Pages
1. `git init`
2. `git add .`
3. `git commit -m "PhonePrice Saudi website live"`
4. `git branch -M main`
5. `git remote add origin https://github.com/USERNAME/phoneprice-sa.git`
6. `git push -u origin main`
7. Go to GitHub Repo > Settings > Pages > Deploy from branch > main > / (root) > Save

Live link: `https://USERNAME.github.io/phoneprice-sa/`

## Folder structure
```
/index.html
/phone.html
/compare.html
/css/style.css
/js/app.js
/js/data.js
/js/compare.js
/images/
/README.md
```