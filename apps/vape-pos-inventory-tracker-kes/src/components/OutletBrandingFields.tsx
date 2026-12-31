import { useRef } from 'react';
import { toast } from 'sonner';
import { useUpload } from 'zitejs/upload';
import { Upload, X, Loader2 } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Label } from '@project/components/ui/label';
import { cn } from '@project/components/lib/utils';

/** Image slot sized and coloured like the sidebar: black, h-28 wide logo or h-12 square badge. */
function LogoSlot({ label, hint, value, onChange, square }: { label: string; hint: string; value: string; onChange: (v: string) => void; square?: boolean }) {
  const { upload, isUploading } = useUpload();
  const input = useRef<HTMLInputElement>(null);
  const pick = async (f?: File) => {
    if (!f) return;
    try { onChange((await upload(f)).url); } catch (e: any) { toast.error(e.message || 'Upload failed'); }
  };
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => input.current?.click()} className={cn('flex items-center justify-center rounded-xl border-2 bg-black border-dashed border-border shadow-md hover:border-primary', square ? 'h-14 w-14 p-1' : 'h-[7.75rem] w-56 p-1')}>
          {isUploading ? <Loader2 className="h-5 w-5 animate-spin text-neutral-400" />
            : value ? <img src={value} alt={label} className={cn('w-full object-contain', square ? 'h-12 rounded-xl' : 'h-28')} />
            : <Upload className="h-5 w-5 text-neutral-400" />}
        </button>
        {value && <Button type="button" variant="ghost" size="icon" onClick={() => onChange('')}><X className="h-4 w-4" /></Button>}
      </div>
      <p className="text-xs text-muted-foreground">{hint}</p>
      <input ref={input} type="file" accept="image/*" hidden onChange={e => { pick(e.target.files?.[0]); e.target.value = ''; }} />
    </div>
  );
}

interface Props {
  logoUrl: string; setLogoUrl: (v: string) => void;
  badgeUrl: string; setBadgeUrl: (v: string) => void;
}

export default function OutletBrandingFields(p: Props) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <LogoSlot label="Sidebar Logo" hint="Wide logo for the open sidebar, 16:9 (e.g. 1600×900 px). Use light lettering on a transparent background: logos are shown on black." value={p.logoUrl} onChange={p.setLogoUrl} />
        <LogoSlot square label="Badge" hint="Square icon (512×512 px) for the collapsed sidebar." value={p.badgeUrl} onChange={p.setBadgeUrl} />
      </div>
    </div>
  );
}
