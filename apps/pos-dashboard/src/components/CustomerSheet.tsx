import { useEffect, useState } from 'react';
import { Pencil, Trash2, HandCoins } from 'lucide-react';
import { getCustomerStatement, type GetCustomerStatementOutputType } from '../functions/getCustomerStatement.functions';
import { deleteCustomer } from '../functions/deleteCustomer.functions';
import { type GetCustomersOutputType } from '../functions/getCustomers.functions';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { Button } from '@project/components/ui/button';
import { Skeleton } from '@project/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { cn } from '@project/components/lib/utils';
import { toast } from 'sonner';
import CustomerDialog from './CustomerDialog';
import { kes, fmtDateTime, errMsg, AGING_LABEL } from '../lib/format';

type Customer = GetCustomersOutputType['customers'][0];

export default function CustomerSheet({ customer, onClose, onChanged, onPay }: { customer: Customer | null; onClose: () => void; onChanged: () => void; onPay: (c: Customer) => void }) {
  const [entries, setEntries] = useState<GetCustomerStatementOutputType['entries'] | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    if (!customer) return;
    setEntries(null);
    getCustomerStatement({ data: { customerId: customer.id } }).then((r) => setEntries(r.entries)).catch((e) => toast.error(errMsg(e)));
  }, [customer?.id, customer?.outstandingDebt]);

  const remove = async () => {
    if (!customer) return;
    try { await deleteCustomer({ data: { id: customer.id } }); toast.success('Customer deleted'); onClose(); onChanged(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <Sheet open={!!customer} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        {customer && (<>
          <SheetHeader><SheetTitle className="font-display text-2xl">{customer.customerName}</SheetTitle></SheetHeader>
          <p className="text-sm text-muted-foreground">{customer.phoneNumber}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
            <div className="rounded-lg bg-secondary p-3 text-secondary-foreground"><p className="text-xs">Owes</p><p className="font-bold">{kes(customer.outstandingDebt)}</p></div>
            <div className="rounded-lg bg-secondary p-3 text-secondary-foreground"><p className="text-xs">Limit</p><p className="font-bold">{kes(customer.creditLimit)}</p></div>
            <div className="rounded-lg bg-secondary p-3 text-secondary-foreground"><p className="text-xs">Aging</p><p className="font-bold">{customer.aging ? AGING_LABEL[customer.aging] : '—'}</p></div>
          </div>
          {customer.notes && <p className="mt-3 text-sm">{customer.notes}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" disabled={customer.outstandingDebt <= 0} onClick={() => onPay(customer)}><HandCoins className="mr-2 h-4 w-4" />Record payment</Button>
            <Button size="sm" variant="outline" onClick={() => setEditOpen(true)}><Pencil className="mr-2 h-4 w-4" />Edit</Button>
            <Button size="sm" variant="outline" className="text-destructive" onClick={() => setConfirm(true)}><Trash2 className="mr-2 h-4 w-4" />Delete</Button>
          </div>
          <h3 className="mb-2 mt-6 text-lg font-semibold">Statement</h3>
          {!entries ? <Skeleton className="h-32" /> : entries.length === 0 ? <p className="text-sm text-muted-foreground">No credit sales or repayments yet.</p> : (
            <div className="divide-y rounded-lg border">
              {entries.map((e) => (
                <div key={e.id} className="flex items-center justify-between p-3 text-sm">
                  <div><p className="font-semibold">{e.label}</p><p className="text-xs text-muted-foreground">{fmtDateTime(e.date)}</p></div>
                  <span className={cn('font-bold', e.type === 'payment' ? 'text-primary' : 'text-warn')}>{e.type === 'payment' ? '−' : '+'}{kes(e.amount)}</span>
                </div>
              ))}
            </div>
          )}
          <CustomerDialog open={editOpen} customer={customer} onClose={() => setEditOpen(false)} onSaved={onChanged} />
          <AlertDialog open={confirm} onOpenChange={setConfirm}>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>Delete {customer.customerName}?</AlertDialogTitle>
                <AlertDialogDescription>Customers with outstanding debt can't be deleted. Past sales stay in history.</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={remove}>Delete</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>)}
      </SheetContent>
    </Sheet>
  );
}
