import { formatPrice, products } from "@/data/products";

// Temporary page to verify fonts, theme tokens and product data. Replace with the real home page.
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="text-5xl text-foreground">Fine Jewellery</h1>
      <p className="mt-3 text-muted">{products.length} pieces</p>
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <li key={p.slug} className="border border-border p-5">
            <p className="text-xs uppercase tracking-widest text-accent">{p.category}</p>
            <h2 className="mt-2 text-2xl">{p.name}</h2>
            <p className="mt-1 text-sm text-muted">
              {p.material} · {p.weight} g
            </p>
            <p className="mt-3">{formatPrice(p.price)}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
