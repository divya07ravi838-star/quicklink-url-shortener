# QuickLink – Cloud URL Shortener

A serverless URL shortener built on Cloudflare Workers and Workers KV, created for my Cloud Computing internship project.

## Live demo
https://url-shortener.divya07ravi838.workers.dev/

## How it works
1. The user pastes a long URL on the web page.
2. The Worker generates a short code and stores it in Workers KV.
3. Opening the short link looks up the code and redirects to the original URL.

## Features
- Shorten any long link in one click
- Copy button for the short link
- Recent links list
- Works on desktop and mobile

## Tech stack
- Cloudflare Workers (JavaScript)
- Cloudflare Workers KV (storage)
- HTML and CSS

## Screenshots

### Home page
![Home page](src/creatinghomepage.png)

### Recent links
![Recent links](src/recentlink.png)

### Copy link confirmation
![Copied](src/copied.png)

### Mobile responsive view
![Mobile view](src/mobileresponsive.png)

### KV binding in Cloudflare
![KV binding](src/bindingurl.png)

### KV namespace entries
![KV entries](src/kv_url.png)
