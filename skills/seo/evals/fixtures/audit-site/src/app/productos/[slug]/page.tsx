"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Product = { name: string; description: string; price: number };

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${slug}`).then(async (res) => {
      if (!res.ok) return setMissing(true);
      setProduct(await res.json());
    });
  }, [slug]);

  if (missing) return <p>Producto no encontrado</p>;
  if (!product) return <p>Cargando…</p>;

  return (
    <main>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <p>${product.price}</p>
      <span onClick={() => router.push("/productos")}>Volver al catálogo</span>
    </main>
  );
}
