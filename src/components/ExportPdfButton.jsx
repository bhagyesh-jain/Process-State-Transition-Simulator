export function ExportPdfButton({ modeCode, modeLabel, busy, onExport }) {
  return (
    <button
      type="button"
      disabled={busy}
      aria-busy={busy ? 'true' : undefined}
      aria-label={busy ? 'Preparing PDF' : `Export ${modeLabel} to PDF`}
      onClick={onExport}
      className={`inline-flex min-h-[36px] items-center gap-1.5 border px-3 py-1 font-mono text-xs font-bold tracking-wide ${
        busy ? 'cursor-wait' : 'cursor-pointer'
      }`}
      style={{
        backgroundColor: 'var(--surface-card)',
        borderColor: 'var(--border-ink)',
        color: 'var(--ink-primary)',
        borderRadius: 'var(--radius-card)',
        boxShadow: 'var(--shadow-offset-sm)',
      }}
    >
      {busy ? (
        <span>Preparing PDF…</span>
      ) : (
        <>
          <span>Export PDF</span>
          <span className="opacity-75">{modeCode}</span>
        </>
      )}
    </button>
  );
}
