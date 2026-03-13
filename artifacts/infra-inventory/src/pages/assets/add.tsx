import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateAsset } from "@/hooks/use-assets";
import { useAllConfigs } from "@/hooks/use-config";
import { Card, Input, Label, Select, Button } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { Save, RefreshCw } from "lucide-react";

export default function AddAsset() {
  const [, navigate] = useLocation();
  const { data: configs, isLoading } = useAllConfigs();
  const { mutateAsync: createAsset, isPending } = useCreateAsset();
  const { toast } = useToast();

  const initialForm = {
    vm_name: '', os_hostname: '', ip_address: '',
    asset_type_id: '', os_type_id: '', os_version_id: '',
    assigned_user: '', department_id: '', business_purpose: '',
    server_status_id: '', me_installed_status: false, tenable_installed_status: false,
    patching_schedule_id: '', patching_type_id: '', location_id: '',
    serial_no: '', idrac_enabled: false, idrac_ip: '',
    eol_status: 'InSupport', server_patch_type: 'Non-Critical',
    asset_username: '', asset_password: '', additional_remarks: ''
  };
  
  const [form, setForm] = useState<any>(initialForm);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setForm(prev => ({ ...prev, [name]: val }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Clean up empty strings to null for integers
      const payload = { ...form };
      ['asset_type_id', 'os_type_id', 'os_version_id', 'department_id', 'server_status_id', 'patching_schedule_id', 'patching_type_id', 'location_id'].forEach(k => {
        if (payload[k] === '') payload[k] = null;
        else payload[k] = parseInt(payload[k]);
      });
      
      await createAsset(payload);
      toast({ title: "Asset created successfully" });
      navigate('/view-assets');
    } catch (error: any) {
      toast({ title: "Failed to create asset", description: error.message, variant: "destructive" });
    }
  };

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading configurations...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Card className="p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b border-border pb-2 text-primary">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2"><Label>VM Name *</Label><Input required name="vm_name" value={form.vm_name} onChange={handleChange} /></div>
              <div className="space-y-2"><Label>OS Hostname *</Label><Input required name="os_hostname" value={form.os_hostname} onChange={handleChange} /></div>
              <div className="space-y-2"><Label>IP Address *</Label><Input required name="ip_address" value={form.ip_address} onChange={handleChange} /></div>
              
              <div className="space-y-2"><Label>Asset Type</Label>
                <Select name="asset_type_id" value={form.asset_type_id} onChange={handleChange}>
                  <option value="">Select...</option>
                  {configs.asset_types.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                </Select>
              </div>
              <div className="space-y-2"><Label>Location</Label>
                <Select name="location_id" value={form.location_id} onChange={handleChange}>
                  <option value="">Select...</option>
                  {configs.locations.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                </Select>
              </div>
              <div className="space-y-2"><Label>Server Status</Label>
                <Select name="server_status_id" value={form.server_status_id} onChange={handleChange}>
                  <option value="">Select...</option>
                  {configs.server_status.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                </Select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b border-border pb-2 text-primary">OS & Ownership</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2"><Label>OS Type</Label>
                <Select name="os_type_id" value={form.os_type_id} onChange={handleChange}>
                  <option value="">Select...</option>
                  {configs.os_types.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                </Select>
              </div>
              <div className="space-y-2"><Label>OS Version</Label>
                <Select name="os_version_id" value={form.os_version_id} onChange={handleChange}>
                  <option value="">Select...</option>
                  {configs.os_versions.filter(v => !form.os_type_id || v.parent_id === parseInt(form.os_type_id)).map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                </Select>
              </div>
              <div className="space-y-2"><Label>EOL Status</Label>
                <Select name="eol_status" value={form.eol_status} onChange={handleChange}>
                  <option value="InSupport">In Support</option>
                  <option value="EOL">End of Life</option>
                  <option value="Decom">Decommissioned</option>
                </Select>
              </div>
              
              <div className="space-y-2"><Label>Department</Label>
                <Select name="department_id" value={form.department_id} onChange={handleChange}>
                  <option value="">Select...</option>
                  {configs.departments.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                </Select>
              </div>
              <div className="space-y-2"><Label>Assigned User</Label><Input name="assigned_user" value={form.assigned_user} onChange={handleChange} /></div>
              <div className="space-y-2"><Label>Business Purpose</Label><Input name="business_purpose" value={form.business_purpose} onChange={handleChange} /></div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b border-border pb-2 text-primary">Security & Patching</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-border bg-background/50 cursor-pointer hover:bg-white/5">
                <input type="checkbox" name="me_installed_status" checked={form.me_installed_status} onChange={handleChange} className="w-5 h-5 accent-primary bg-background border-border rounded" />
                <span className="text-sm font-medium">ME Installed</span>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-xl border border-border bg-background/50 cursor-pointer hover:bg-white/5">
                <input type="checkbox" name="tenable_installed_status" checked={form.tenable_installed_status} onChange={handleChange} className="w-5 h-5 accent-primary bg-background border-border rounded" />
                <span className="text-sm font-medium">Tenable Installed</span>
              </label>
              
              <div className="space-y-2"><Label>Patching Schedule</Label>
                <Select name="patching_schedule_id" value={form.patching_schedule_id} onChange={handleChange}>
                  <option value="">Select...</option>
                  {configs.patching_schedule.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                </Select>
              </div>
              <div className="space-y-2"><Label>Patching Type</Label>
                <Select name="patching_type_id" value={form.patching_type_id} onChange={handleChange}>
                  <option value="">Select...</option>
                  {configs.patching_type.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                </Select>
              </div>
              <div className="space-y-2"><Label>Server Patch Type</Label>
                <Select name="server_patch_type" value={form.server_patch_type} onChange={handleChange}>
                  <option value="Critical">Critical</option>
                  <option value="Non-Critical">Non-Critical</option>
                  <option value="Test">Test</option>
                </Select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b border-border pb-2 text-primary">Hardware & Credentials</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2"><Label>Serial Number</Label><Input name="serial_no" value={form.serial_no} onChange={handleChange} /></div>
              
              <label className="flex items-center gap-3 p-3 mt-7 rounded-xl border border-border bg-background/50 cursor-pointer hover:bg-white/5 h-11">
                <input type="checkbox" name="idrac_enabled" checked={form.idrac_enabled} onChange={handleChange} className="w-5 h-5 accent-primary" />
                <span className="text-sm font-medium">iDRAC Enabled</span>
              </label>
              {form.idrac_enabled && <div className="space-y-2"><Label>iDRAC IP</Label><Input name="idrac_ip" value={form.idrac_ip} onChange={handleChange} /></div>}

              <div className="space-y-2"><Label>Asset Username</Label><Input name="asset_username" value={form.asset_username} onChange={handleChange} /></div>
              <div className="space-y-2"><Label>Asset Password</Label><Input type="password" name="asset_password" value={form.asset_password} onChange={handleChange} /></div>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>Additional Remarks</Label>
            <textarea name="additional_remarks" value={form.additional_remarks} onChange={handleChange} className="w-full rounded-xl border border-border bg-background/50 p-3 text-sm focus:ring-2 focus:ring-primary outline-none" rows={3}></textarea>
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={() => setForm(initialForm)}><RefreshCw size={16}/> Clear Form</Button>
            <Button type="submit" isLoading={isPending}><Save size={16}/> Add Asset</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
