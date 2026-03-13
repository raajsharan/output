import { useDbCheck } from "@/hooks/use-settings";
import { Card, Button, Badge } from "@/components/ui";
import { Database, RefreshCw, CheckCircle, AlertTriangle } from "lucide-react";

export default function DbCheck() {
  const { data, isLoading, refetch, isFetching } = useDbCheck();

  return (
    <Card className="max-w-2xl p-8">
      <div className="flex justify-between items-start mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-primary/10 text-primary"><Database size={24}/></div>
          <div>
            <h2 className="text-2xl font-display font-bold">Database Status</h2>
            <p className="text-sm text-muted-foreground">Verify connection to primary data store</p>
          </div>
        </div>
        <Button variant="outline" size="icon" onClick={() => refetch()} isLoading={isFetching}>
          <RefreshCw size={18} />
        </Button>
      </div>

      {isLoading && !data ? (
        <div className="animate-pulse space-y-4">
          <div className="h-16 bg-background rounded-xl"></div>
          <div className="h-16 bg-background rounded-xl"></div>
        </div>
      ) : data ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-5 rounded-xl border border-border bg-background/50">
            <span className="font-medium text-white">Connection Status</span>
            {data.connected ? (
              <Badge variant="success" className="gap-2 px-3 py-1 text-sm"><CheckCircle size={14}/> Connected</Badge>
            ) : (
              <Badge variant="danger" className="gap-2 px-3 py-1 text-sm"><AlertTriangle size={14}/> Disconnected</Badge>
            )}
          </div>
          
          <div className="flex items-center justify-between p-5 rounded-xl border border-border bg-background/50">
            <span className="font-medium text-white">Latency</span>
            <span className="font-mono text-primary font-bold">{data.latency_ms ? `${data.latency_ms}ms` : '-'}</span>
          </div>

          <div className="flex items-center justify-between p-5 rounded-xl border border-border bg-background/50">
            <span className="font-medium text-white">Configuration</span>
            {data.database_url_set ? (
              <span className="text-emerald-400 text-sm font-medium">Valid DATABASE_URL</span>
            ) : (
              <span className="text-red-400 text-sm font-medium">Missing DATABASE_URL</span>
            )}
          </div>
        </div>
      ) : null}
    </Card>
  );
}
