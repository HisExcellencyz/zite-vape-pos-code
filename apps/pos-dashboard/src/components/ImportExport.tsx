import { useRef, useState } from 'react';
import { Download, Upload, Loader2, FileSpreadsheet } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { parseCsv, downloadCsv, toCsv, CsvRow } from '../lib/csv';
import { errMsg } from '../lib/format';
import { ActionButton } from './Common';

type Props = {
  entity: string;
  headers: string[];
  /** Returns rows for export (may fetch). */
  getRows: () => Promise<(string | number | boolean | null | undefined)[][]> | (string | number | boolean | null | undefined)[][];
  /** Example rows for the import template. */
  example?: (string | number)[][];
  /** Omit to make the page export-only. */
  onImport?: (rows: CsvRow[]) => Promise<string>;
};

export default function ImportExport({ entity, headers, getRows, example, onImport }: Props) {
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<'in' | 'out' | null>(null);
  const slug = entity.toLowerCase().replace(/\s+/g, '-');

  const exportCsv = async () => {
    setBusy('out');
    try {
      const rows = await getRows();
      downloadCsv(`sayari-${slug}-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(headers, rows));
      toast.success(`Exported ${rows.length} ${entity.toLowerCase()}`);
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(null); }
  };

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f || !onImport) return;
    setBusy('in');
    try {
      const rows = parseCsv(await f.text());
      if (!rows.length) throw new Error('The file has no data rows');
      const missing = headers.filter((h) => !(h.toLowerCase() in rows[0]));
      if (missing.length === headers.length) throw new Error(`Columns not recognised. Expected: ${headers.join(', ')}`);
      toast.success(await onImport(rows));
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(null); }
  };

  return (
    <>
      {onImport && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" disabled={!!busy} title="Import" aria-label="Import" className="h-12 min-w-[3.25rem] flex-col gap-1 px-1.5 text-[10px] font-medium leading-none sm:h-10 sm:min-w-0 sm:flex-row sm:gap-2 sm:px-4 sm:text-sm">{busy === 'in' ? <Loader2 className="h-5 w-5 animate-spin sm:h-4 sm:w-4" /> : <Upload className="h-5 w-5 sm:h-4 sm:w-4" />}Import</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => file.current?.click()}><Upload className="mr-2 h-4 w-4" />Upload CSV file</DropdownMenuItem>
            <DropdownMenuItem onClick={() => downloadCsv(`sayari-${slug}-template.csv`, toCsv(headers, example ?? []))}>
              <FileSpreadsheet className="mr-2 h-4 w-4" />Download template
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <ActionButton icon={Download} label="Export" variant="outline" busy={busy === 'out'} disabled={!!busy} onClick={exportCsv} />
      <input ref={file} type="file" accept=".csv,text/csv" className="hidden" onChange={pick} />
    </>
  );
}
