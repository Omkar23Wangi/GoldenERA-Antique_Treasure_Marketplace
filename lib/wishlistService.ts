// Client-side service to interact with wishlist API

export async function fetchWishlist(userId: string): Promise<string[]> {
  const res = await fetch(`/api/wishlist?userId=${encodeURIComponent(userId)}`);
  if (!res.ok) throw new Error('Failed to fetch wishlist');
  const data = await res.json();
  return (data.items || []).map((it: any) => it.productId);
}

export async function addToWishlist(userId: string, productId: string): Promise<void> {
  const res = await fetch('/api/wishlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, productId }),
  });
  if (!res.ok) throw new Error('Failed to add to wishlist');
}

export async function removeFromWishlist(userId: string, productId: string): Promise<void> {
  const res = await fetch('/api/wishlist', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, productId }),
  });
  if (!res.ok) throw new Error('Failed to remove from wishlist');
}