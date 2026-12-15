export default function Loading() {
  return (
    <div role="status" aria-label="Memuat" className="wrap animate-pulse py-12">
      <div className="h-12 w-48 bg-slate-100 rounded-xl mb-5" />
      <div className="grid-products">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-64 bg-slate-100 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
