import { Printer } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { BADGE_URL, kes, fmtDateTime } from '../lib/format';

export type ReceiptData = {
  receiptNumber: number;
  total: number;
  saleDate: string;
  method: string;
  customerName: string;
  lines: { name: string; unit: string; quantity: number; price: number }[];
};

export default function ReceiptDialog({ data, onClose }: { data: ReceiptData | null; onClose: () => void }) {
  return (
    <Dialog open={!!data} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Sale complete <span className="own-colour">🎉</span></DialogTitle></DialogHeader>
        {data && (
          <div id="print-receipt" className="space-y-3 text-sm">
            <div className="text-center">
              <img src={BADGE_URL} alt="Sayari Matunda" className="mx-auto h-20 rounded-2xl bg-white p-1" />
              <p className="font-bold">Receipt #{data.receiptNumber}</p>
              <p className="text-xs text-muted-foreground">{fmtDateTime(data.saleDate)}</p>
            </div>
            <div className="space-y-1 border-y border-dashed py-2">
              {data.lines.map((l, i) => (
                <div key={i} className="flex justify-between gap-2">
                  <span>{l.quantity} × {l.unit} {l.name}</span><span>{kes(l.price * l.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-base font-bold"><span>Total</span><span>{kes(data.total)}</span></div>
            <p className="text-xs text-muted-foreground">Paid by {data.method} · {data.customerName}</p>
            <p className="text-center text-xs">Freshness in every bite!</p>
          </div>
        )}
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Print</Button>
          <Button className="flex-1" onClick={onClose}>New sale</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
