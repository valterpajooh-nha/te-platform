@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap');
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  * { box-sizing: border-box; }
  html { font-family: 'Inter', system-ui, sans-serif; }
  body { @apply bg-slate-50 text-slate-800 antialiased; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { @apply bg-transparent; }
  ::-webkit-scrollbar-thumb { @apply bg-slate-200 rounded-full; }
  ::-webkit-scrollbar-thumb:hover { @apply bg-slate-300; }
}

@layer components {
  .btn-primary {
    @apply inline-flex items-center gap-2 px-4 py-2 bg-navy-600 text-white text-sm font-medium rounded-lg
    hover:bg-navy-800 active:scale-95 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed;
  }
  .btn-secondary {
    @apply inline-flex items-center gap-2 px-4 py-2 bg-white text-slate-700 text-sm font-medium rounded-lg
    border border-slate-200 hover:bg-slate-50 active:scale-95 transition-all duration-150;
  }
  .btn-danger {
    @apply inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg
    hover:bg-red-700 active:scale-95 transition-all duration-150;
  }
  .btn-success {
    @apply inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-lg
    hover:bg-teal-800 active:scale-95 transition-all duration-150;
  }
  .card { @apply bg-white rounded-xl border border-slate-100 shadow-card; }
  .input {
    @apply w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg
    focus:outline-none focus:ring-2 focus:ring-navy-600/20 focus:border-navy-600
    placeholder:text-slate-400 transition-colors;
  }
  .label { @apply block text-xs font-medium text-slate-600 mb-1; }
  .badge { @apply inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium; }
  .badge-blue   { @apply badge bg-blue-50 text-blue-700; }
  .badge-green  { @apply badge bg-teal-50 text-teal-700; }
  .badge-yellow { @apply badge bg-amber-50 text-amber-700; }
  .badge-red    { @apply badge bg-red-50 text-red-700; }
  .badge-gray   { @apply badge bg-slate-100 text-slate-600; }
  .badge-navy   { @apply badge bg-navy-50 text-navy-600; }
}
