# TanStack Start for React Router Framework users

The biggest difference is **who connects a write to the next read**. In React Router
Framework, submitting to a route `action` normally causes React Router to revalidate
the page's loaders. In TanStack Start, calling a server function performs the write.
You decide which data to refresh afterward.

## Run the example

Use Node 22.12+ and run these commands from the repo root:

```sh
cd app-tanstack
npm install
npm run dev
```

This is a standalone app. It doesn't use the workshop CLI, a separate API, or a database.
Open `/`, add **Blue Hour**, click the print to visit `/products/blue-hour`, then remove it
on `/cart`. Watch the header count and the buttons. The cart lives in session cookies,
with one copy allowed per print.

**TanStack Router** provides routes, loaders, and a cache for loader data.
**TanStack Start** adds server rendering and server functions. Together they're the
comparison to React Router Framework here. **TanStack Query** is optional; this example
doesn't use it.

## Loaders: where does the code run?

In React Router Framework, a server `loader` stays on the server. On a client navigation,
React Router requests its data. You can call your database directly in that loader.
Browser-only loading is a separate `clientLoader` export.

In Start, the **same route loader can run on the server and in the browser**. On an
initial server render it runs on the server. On a client navigation it can run in the
browser. Put database calls, cookie reads, and other server-only work in a server function.

See [the product route](app-tanstack/src/routes/products.$productId.tsx). Its loader
reads `params.productId` and calls `getProduct({ data: params.productId })`. On the server
that's a direct call. From the browser, Start makes a request to run the handler on the
server. The component gets the typed result with `Route.useLoaderData()`.

The [root route](app-tanstack/src/routes/__root.tsx) loads the cart. The header,
buttons, and [cart page](app-tanstack/src/routes/cart.tsx) all read that same loader
result. `RootRoute.useLoaderData()` is similar to `useRouteLoaderData('root')` in RR.

## Actions and mutations: what replaces `fetcher.Form`?

In the React Router workshop, a product button can submit a `fetcher.Form` to the
[cart route's action](app-react-router-framework/app/routes/cart.tsx) without navigating.
The URL selects the action, `request.formData()` supplies the input, and the fetcher
tracks the submission.

In Start, the button **imports the function it wants to call**. There's no route
`action` export, and `/cart` doesn't have to handle the write. Follow one click:

1. [CartButton.tsx](app-tanstack/src/CartButton.tsx) uses React's `useActionState`
   for each form's pending and error state. The lowercase `<form action={submit}>`
   calls a React function, not a route action.
2. `useServerFn(updateCart)` gives the component a callable function that also handles
   Start redirects. It passes `{ productId, add }` as `data` without navigating.
3. [shop.ts](app-tanstack/src/shop.ts) defines `updateCart` with
   `createServerFn({ method: 'POST' })`. Its validator checks the input and its handler
   sets or removes the cookie.
4. Back in the button, `await router.invalidate({ sync: true })` refreshes the loader
   data before the form finishes pending.

That combination covers this use of `useFetcher`. `useServerFn` alone doesn't track
pending state or revalidate loaders. This particular form also needs JavaScript; it
doesn't have the native URL submission fallback of an RR `<Form method="post">`.

## Revalidation: what gets refreshed?

RR normally revalidates active loaders after a successful action. `shouldRevalidate`
lets a route adjust that behavior. For a manual refresh, think `useRevalidator()`.

TanStack Router caches loader results. `staleTime` controls how long data counts as fresh
on navigation. The default is zero, so a later visit can show cached data while the
loader refreshes. **Stale doesn't mean a POST automatically triggers a reload.**

Here, `router.invalidate()` marks cached matches stale and reloads active loaders.
On the product page that includes both the cart and the product. We use `sync: true` to
wait for fresh data. If only the cart needs refreshing, you can narrow the invalidation
with `filter: match => match.routeId === RootRoute.id`.

**Try it:** Comment out the `router.invalidate` line in `CartButton.tsx`, then add a
print. The server sets the cookie, but the header still shows the old count. Reload the
page and the print is there. That's the step RR normally handles for you.

## When would I add TanStack Query?

When multiple screens need the same data independently of the route tree, you might
let Query own that cache. A loader can prime it with `queryClient.ensureQueryData`,
components can subscribe with `useSuspenseQuery`, and `useMutation` can call the
server function. On success, `queryClient.invalidateQueries({ queryKey: ['cart'] })`
refreshes active cart queries. In this app the router owns the cart data, so router
invalidation is enough.
