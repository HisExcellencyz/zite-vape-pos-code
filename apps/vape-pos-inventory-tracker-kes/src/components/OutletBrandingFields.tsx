import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { useUpload } from 'zitejs/upload';
import { Upload, Wand2, X, Loader2 } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { cn } from '@project/components/lib/utils';
import { extractLogoColors } from '../lib/outletTheme';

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

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex items-center gap-2">
        <input type="color" value={value || '#888888'} onChange={e => onChange(e.target.value)} className="h-9 w-10 cursor-pointer rounded-md border border-border bg-transparent" />
        <Input value={value} onChange={e => onChange(e.target.value)} placeholder="Default" className="font-mono" />
      </div>
    </div>
  );
}

interface Props {
  logoUrl: string; setLogoUrl: (v: string) => void;
  badgeUrl: string; setBadgeUrl: (v: string) => void;
  primary: string; setPrimary: (v: string) => void;
  accent: string; setAccent: (v: string) => void;
}

export default function OutletBrandingFields(p: Props) {
  const [reading, setReading] = useState(false);
  const fromLogo = async () => {
    const src = p.logoUrl || p.badgeUrl;
    if (!src) return toast.error('Upload a logo first');
    setReading(true);
    try {
      const [a, b] = await extractLogoColors(src);
      p.setPrimary(a); p.setAccent(b || '');
      toast.success('Colours taken from the logo');
    } catch (e: any) { toast.error(e.message); } finally { setReading(false); }
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <LogoSlot label="Sidebar Logo" hint="Wide logo for the open sidebar, 16:9 (e.g. 1600×900 px). Use light lettering on a transparent background: logos are shown on black." value={p.logoUrl} onChange={p.setLogoUrl} />
        <LogoSlot square label="Badge" hint="Square icon (512×512 px) for the collapsed sidebar." value={p.badgeUrl} onChange={p.setBadgeUrl} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <ColorField label="Brand Colour" value={p.primary} onChange={p.setPrimary} />
        <ColorField label="Accent Colour" value={p.accent} onChange={p.setAccent} />
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={fromLogo} disabled={reading}>
          {reading ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Wand2 className="mr-1 h-3.5 w-3.5" />} Match colours to logo
        </Button>
        {(p.primary || p.accent) && <Button type="button" variant="ghost" size="sm" onClick={() => { p.setPrimary(''); p.setAccent(''); }}>Use default colours</Button>}
      </div>
    </div>
  );
}
