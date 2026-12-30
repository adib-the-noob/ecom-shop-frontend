# TRADEXA shop

Where customers see what is for sale, order it and follow their orders. They pay in cash on delivery. The staff works in
`../ecom-w-db`, and both use the API in `../backend`.

```sh
cp .env.example .env   # where the backend runs
npm install
npm run dev            # http://127.0.0.1:3001
npm test
```

- The cart is a cookie with ids and amounts. Names, prices and stock always come from the backend.
- Someone sees the exact total before ordering. The backend refuses the order when a price changed since.
- In development the code sent to the phone is always 123456.
