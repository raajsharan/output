import { useState, useEffect } from "react";
import { useBranding, useUpdateBranding } from "@/hooks/use-settings";
import { Card, Input, Label, Button } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { Save } from "lucide-react";

export default function BrandingSettings() {
  const { data, isLoading } = useBranding();
  const { mutateAsync, isPending } = useUpdateBranding();
  const { toast } = useToast();
  
  const [form, setForm] = useState({ app_name: '', logo_url: '' });

  useEffect(() => {
    if (data) setForm({ app_name: data.app_name || '', logo_url: data.logo_url || '' });
  }, [data]);

  const handleSave = async () => {
    try {
      await mutateAsync(form);
      toast({ title: "Branding updated successfully" });
    } catch (e:any) {
      toast({ title: "Failed to update", description: e.message, variant: "destructive" });
    }
  };

  if (isLoading) return null;

  return (
    <Card className="max-w-2xl p-8">
      <h2 className="text-2xl font-display font-bold mb-6">Branding Settings</h2>
      
      <div className="space-y-6">
        <div className="space-y-2">
          <Label>Application Name</Label>
          <Input value={form.app_name} onChange={e => setForm({...form, app_name: e.target.value})} placeholder="Infra Inventory" />
        </div>
        
        <div className="space-y-2">
          <Label>Logo URL</Label>
          <Input value={form.logo_url} onChange={e => setForm({...form, logo_url: e.target.value})} placeholder="https://example.com/logo.png" />
          {form.logo_url && (
            <div className="mt-4 p-4 border border-border rounded-xl bg-background/50 inline-block">
              <img src={form.logo_url} alt="Logo Preview" className="h-12 w-auto" />
            </div>
          )}
        </div>

        <Button onClick={handleSave} isLoading={isPending}><Save size={16}/> Save Changes</Button>
      </div>
    </Card>
  );
}
