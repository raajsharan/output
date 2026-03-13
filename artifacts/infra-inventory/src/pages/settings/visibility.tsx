import { useState, useEffect } from "react";
import { useVisibility, useUpdateVisibility } from "@/hooks/use-settings";
import { Card, Button } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { ShieldAlert } from "lucide-react";

export default function VisibilitySettings() {
  const { data, isLoading } = useVisibility();
  const { mutateAsync, isPending } = useUpdateVisibility();
  const { toast } = useToast();
  
  const [form, setForm] = useState<any>({});

  useEffect(() => { if (data) setForm(data); }, [data]);

  const toggle = (key: string) => setForm((p:any) => ({ ...p, [key]: !p[key] }));

  const handleSave = async () => {
    try {
      await mutateAsync(form);
      toast({ title: "Visibility settings updated" });
    } catch (e:any) {
      toast({ title: "Failed to update", description: e.message, variant: "destructive" });
    }
  };

  if (isLoading) return null;

  const fields = [
    { key: 'show_dashboard', label: 'Show Dashboard' },
    { key: 'show_add_asset', label: 'Show Add Asset Page' },
    { key: 'show_view_assets', label: 'Show View Assets Page' },
    { key: 'show_inventory_config', label: 'Show Configuration Page' },
    { key: 'show_settings', label: 'Show Settings Menu' },
    { key: 'show_password', label: 'Allow Password Visibility (Global)' },
  ];

  return (
    <Card className="max-w-2xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <ShieldAlert className="text-primary" size={24} />
        <h2 className="text-2xl font-display font-bold">Access Controls</h2>
      </div>
      <p className="text-muted-foreground mb-8 text-sm">Control which pages are visible to non-admin users across the application.</p>
      
      <div className="space-y-4 mb-8">
        {fields.map(f => (
          <div key={f.key} className="flex items-center justify-between p-4 rounded-xl border border-border bg-background/50">
            <span className="font-medium text-sm text-white">{f.label}</span>
            <button 
              onClick={() => toggle(f.key)}
              className={`w-12 h-6 rounded-full relative transition-colors ${form[f.key] ? 'bg-primary' : 'bg-border'}`}
            >
              <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${form[f.key] ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        ))}
      </div>

      <Button onClick={handleSave} isLoading={isPending}>Save Configuration</Button>
    </Card>
  );
}
