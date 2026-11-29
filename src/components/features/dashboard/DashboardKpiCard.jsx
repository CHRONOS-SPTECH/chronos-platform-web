function DashboardKpiCard({ children, className = "" }) {
  return (
    <article
      className={`min-h-[160px] rounded-2xl border border-slate-100 border-l-4 border-l-green-700 bg-white p-5 shadow-sm ${className}`}
    >
      {children}
    </article>
  );
}

export default DashboardKpiCard;
