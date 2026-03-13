import { useUsers, useUpdateUser, useDeleteUser } from "@/hooks/use-users";
import { Card, Select, Button, Badge } from "@/components/ui";
import { Trash2, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function UsersList() {
  const { data, isLoading } = useUsers();
  const { mutateAsync: updateUser } = useUpdateUser();
  const { mutateAsync: deleteUser } = useDeleteUser();
  const { toast } = useToast();

  const handleRoleChange = async (id: number, role: string) => {
    try {
      await updateUser({ id, data: { role } });
      toast({ title: "User role updated" });
    } catch(e:any) {
      toast({ title: "Update failed", description: e.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if(confirm("Remove this user completely?")) {
      try {
        await deleteUser(id);
        toast({ title: "User deleted" });
      } catch(e:any) {
        toast({ title: "Delete failed", description: e.message, variant: "destructive" });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="text-primary" size={28} />
        <h2 className="text-3xl font-display font-bold">User Management</h2>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase bg-sidebar/50 text-muted-foreground border-b border-border">
            <tr>
              <th className="px-6 py-4 font-medium">Name</th>
              <th className="px-6 py-4 font-medium">Email</th>
              <th className="px-6 py-4 font-medium">Current Role</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr><td colSpan={4} className="p-8 text-center">Loading users...</td></tr>
            ) : data?.map(user => (
              <tr key={user.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4 font-medium text-white">{user.name}</td>
                <td className="px-6 py-4 text-muted-foreground">{user.email}</td>
                <td className="px-6 py-4">
                  <Select 
                    value={user.role} 
                    onChange={e => handleRoleChange(user.id, e.target.value)}
                    className="w-40 h-9"
                  >
                    <option value="admin">Administrator</option>
                    <option value="read_write">Read & Write</option>
                    <option value="read_only">Read Only</option>
                  </Select>
                </td>
                <td className="px-6 py-4 text-right">
                  <Button variant="ghost" size="icon" className="text-red-400 hover:bg-red-400/20" onClick={() => handleDelete(user.id)}>
                    <Trash2 size={16} />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
