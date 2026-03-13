import { useState } from "react";
import { useConfigItems, useCreateConfigItem, useDeleteConfigItem } from "@/hooks/use-config";
import { Card, Button, Input, Modal } from "@/components/ui";
import { Trash2, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TABS = [
  { id: 'asset_types', label: 'Asset Types' },
  { id: 'os_types', label: 'OS Types' },
  { id: 'os_versions', label: 'OS Versions' },
  { id: 'departments', label: 'Departments' },
  { id: 'server_status', label: 'Server Status' },
  { id: 'patching_schedule', label: 'Patching Sched' },
  { id: 'patching_type', label: 'Patching Type' },
  { id: 'locations', label: 'Locations' },
];

export default function Config() {
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const { data, isLoading } = useConfigItems(activeTab);
  const { mutateAsync: createItem } = useCreateConfigItem(activeTab);
  const { mutateAsync: deleteItem } = useDeleteConfigItem(activeTab);
  const { toast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newItemName, setNewItemName] = useState("");

  const handleCreate = async () => {
    if (!newItemName) return;
    try {
      await createItem({ name: newItemName });
      setIsModalOpen(false);
      setNewItemName("");
      toast({ title: "Item added" });
    } catch(e:any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if(confirm("Delete this configuration item?")) {
      try {
        await deleteItem(id);
      } catch(e:any) {
        toast({ title: "Error", description: e.message, variant: "destructive" });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${activeTab === tab.id ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'bg-card border border-border text-muted-foreground hover:text-white hover:bg-white/5'}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-display font-bold text-white capitalize">{activeTab.replace('_', ' ')}</h2>
          <Button size="sm" onClick={() => setIsModalOpen(true)}><Plus size={16}/> Add New</Button>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-muted-foreground">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data?.map((item: any) => (
              <div key={item.id} className="flex justify-between items-center p-4 rounded-xl border border-border bg-background/50 hover:bg-white/5 transition-colors group">
                <span className="font-medium">{item.name}</span>
                <button className="text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDelete(item.id)}>
                  <Trash2 size={16}/>
                </button>
              </div>
            ))}
            {data?.length === 0 && <div className="col-span-full py-8 text-center text-muted-foreground">No items configured yet.</div>}
          </div>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Configuration Item">
        <div className="space-y-4">
          <Input placeholder="Name..." value={newItemName} onChange={e => setNewItemName(e.target.value)} autoFocus />
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Save Item</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
