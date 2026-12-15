# travel_with_us

## Configure the chat API

GitHub Pages serves the chat page as browser JavaScript, so a Groq API key must not
be added to `API/chat.js`, `API/script.js`, or committed to this repository. The
chat page currently loads `API/chat.js` and uses a Cloudflare Worker as a backend:

1. In Cloudflare, create a Worker and paste in `worker/index.js`.
2. In the Worker settings, add `GROQ_API_KEY` as a secret using a key from
   [Groq Console](https://console.groq.com/keys). Do not commit the key.
3. Deploy the Worker. In `worker/index.js`, change `ALLOWED_ORIGIN` if the site
   uses a custom domain instead of `https://maheshx008-prog.github.io`.
4. Copy the deployed Worker URL into `API/chat.js` as `API_URL`, replacing the
   `YOUR-WORKER` placeholder, then publish the site.

The Worker restricts request origin, message size, model, and output token count.
Origin checks are not a substitute for rate limiting; configure a Cloudflare rate
limit for the Worker to reduce unwanted usage.