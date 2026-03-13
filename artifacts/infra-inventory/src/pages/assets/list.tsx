import { useState } from "react";
import { useAssets, useDeleteAsset, useImportAssets } from "@/hooks/use-assets";
import { useAllConfigs } from "@/hooks/use-config";
import { useVisibility } from "@/hooks/use-settings";
import { Card, Input, Button, Badge, Select, Modal } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { Search, Eye, EyeOff, Upload, Trash2, Edit, FileSpreadsheet } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

export default function ViewAssets() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { data: vSettings } = useVisibility();
  const { data: configs } = useAllConfigs();
  const { mutateAsync: deleteAsset } = useDeleteAsset();
  const { mutateAsync: importCsv, isPending: importing } = useImportAssets();
  const { toast } = useToast();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ location_id: '', department_id: '', server_status_id: '', asset_type_id: '' });
  const [showPasswordsLocal, setShowPasswordsLocal] = useState(false);
  
  const { data, isLoading } = useAssets({ page, limit: 10, search, ...filters });

  const showPasswordsGlobal = vSettings?.show_password || user?.role === 'admin';
  const canEdit = user?.role === 'admin' || user?.role === 'read_write';

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this asset?")) {
      try {
        await deleteAsset(id);
        toast({ title: "Asset deleted" });
      } catch (e:any) {
        toast({ title: "Error", description: e.message, variant: "destructive" });
      }
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const res = await importCsv(e.target.files[0]);
        toast({ title: `Imported ${res.imported} assets. ${res.errors.length} errors.` });
      } catch (err:any) {
        toast({ title: "Import failed", description: err.message, variant: "destructive" });
      }
      e.target.value = '';
    }
  };

  const getStatusBadge = (status: string) => {
    if (!status) return <Badge>Unknown</Badge>;
    if (status.toLowerCase().includes('alive')) return <Badge variant="success">{status}</Badge>;
    if (status.toLowerCase().includes('power')) return <Badge variant="warning">{status}</Badge>;
    return <Badge variant="danger">{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      <Card className="p-4 md:p-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <Input className="pl-10" placeholder="Search hostname, IP, user..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {configs && (
            <>
              <Select className="w-36 h-9 text-xs" value={filters.location_id} onChange={e => setFilters({...filters, location_id: e.target.value})}>
                <option value="">All Locations</option>
                {configs.locations.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
              </Select>
              <Select className="w-36 h-9 text-xs" value={filters.server_status_id} onChange={e => setFilters({...filters, server_status_id: e.target.value})}>
                <option value="">All Statuses</option>
                {configs.server_status.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
              </Select>
            </>
          )}
          
          {showPasswordsGlobal && (
            <Button variant="outline" size="icon" onClick={() => setShowPasswordsLocal(!showPasswordsLocal)}>
              {showPasswordsLocal ? <EyeOff size={16}/> : <Eye size={16}/>}
            </Button>
          )}

          {canEdit && (
            <div className="relative">
              <input type="file" id="csv-upload" className="hidden" accept=".csv" onChange={handleImport} />
              <label htmlFor="csv-upload" className="inline-flex items-center gap-2 justify-center rounded-xl font-medium transition-all h-11 px-4 py-2 text-sm border border-border hover:bg-white/5 cursor-pointer">
                {importing ? <Upload size={16} className="animate-bounce" /> : <FileSpreadsheet size={16} />}
                Import CSV
              </label>
            </div>
          )}
        </div>
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead className="text-xs uppercase bg-sidebar/50 text-muted-foreground border-b border-border">
            <tr>
              <th className="px-6 py-4 font-medium">Hostname / IP</th>
              <th className="px-6 py-4 font-medium">Type & OS</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Location</th>
              <th className="px-6 py-4 font-medium">Credentials</th>
              {canEdit && <th className="px-6 py-4 font-medium text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">Loading assets...</td></tr>
            ) : data?.assets?.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">No assets found</td></tr>
            ) : data?.assets.map(asset => (
              <tr key={asset.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <div className="font-semibold text-white">{asset.os_hostname}</div>
                  <div className="text-xs text-primary">{asset.ip_address}</div>
                </td>
                <td className="px-6 py-4">
                  <div>{asset.asset_type_name || '-'}</div>
                  <div className="text-xs text-muted-foreground">{asset.os_type_name} {asset.os_version_name}</div>
                </td>
                <td className="px-6 py-4">
                  {getStatusBadge(asset.server_status_name || '')}
                </td>
                <td className="px-6 py-4">{asset.location_name || '-'}</td>
                <td className="px-6 py-4 font-mono text-xs">
                  <div>{asset.asset_username || '-'}</div>
                  <div className="text-muted-foreground">
                    {asset.asset_password ? (showPasswordsGlobal && showPasswordsLocal ? asset.asset_password : '••••••••') : '-'}
                  </div>
                </td>
                {canEdit && (
                  <td className="px-6 py-4 text-right space-x-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-400" onClick={() => {/* edit logic */}}><Edit size={14}/></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:bg-red-400/20" onClick={() => handleDelete(asset.id)}><Trash2 size={14}/></Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        
        {data && data.total_pages > 1 && (
          <div className="p-4 border-t border-border flex justify-between items-center bg-sidebar/30">
            <span className="text-sm text-muted-foreground">Page {page} of {data.total_pages}</span>
            <div className="space-x-2">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</Button>
              <Button variant="outline" size="sm" disabled={page === data.total_pages} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
