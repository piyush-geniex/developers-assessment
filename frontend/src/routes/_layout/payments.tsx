import { createFileRoute } from "@tanstack/react-router"
import { useState, useEffect } from "react"
import axios from "axios"
import { Eye, X, Check, Calendar, AlertCircle, Loader2, Search } from "lucide-react"

export const Route = createFileRoute("/_layout/payments")({
  component: Payments,
})

function Payments() {
  // As per AGENTS.md, initialize the client directly in the component
  const API_URL = "http://localhost:8000"; 

  const [worklogs, setWorklogs] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [excludedFreelancerIds, setExcludedFreelancerIds] = useState<string[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [detailedWorklog, setDetailedWorklog] = useState<any | null>(null);
  const [detailedEntries, setDetailedEntries] = useState<any[]>([]);
  const [entriesLoading, setEntriesLoading] = useState(false);

  // Client-side pagination as per AGENTS.md
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const fetchWorklogs = async () => {
    setLoading(true);
    setError(null);
    try {
      let url = `${API_URL}/api/v1/payments/worklogs`;
      const params = new URLSearchParams();
      if (startDate) params.append("start_date", startDate);
      if (endDate) params.append("end_date", endDate);
      if (params.toString()) url += `?${params.toString()}`;

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`
        }
      });
      setWorklogs(response.data);
      // Auto-select pending worklogs by default
      setSelectedIds(response.data.filter((w: any) => w.status === "pending").map((w: any) => w.id));
    } catch (err) {
      setError("Failed to load worklogs. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorklogs();
  }, []);

  const fetchDetails = async (wlId: string) => {
    setEntriesLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/v1/payments/worklogs/${wlId}/entries`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`
        }
      });
      setDetailedEntries(response.data);
    } catch (err) {
      console.error("Failed to load entries", err);
    } finally {
      setEntriesLoading(false);
    }
  };

  const handleProcessPayment = async () => {
    try {
      const finalWorklogIds = selectedIds.filter(id => {
        const wl = worklogs.find(w => w.id === id);
        return wl && !excludedFreelancerIds.includes(wl.freelancer_id);
      });

      const finalFreelancerIds = Array.from(new Set(
        worklogs
          .filter(w => selectedIds.includes(w.id) && !excludedFreelancerIds.includes(w.freelancer_id))
          .map(w => w.freelancer_id)
      ));

      await axios.post(`${API_URL}/api/v1/payments/process`, {
        worklog_ids: finalWorklogIds,
        freelancer_ids: finalFreelancerIds
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`
        }
      });
      
      setIsReviewing(false);
      fetchWorklogs();
      alert("Payments processed successfully!");
    } catch (err) {
      alert("Failed to process payments.");
      console.error(err);
    }
  };

  const toggleWorklogSelection = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleFreelancerExclusion = (freelancerId: string) => {
    setExcludedFreelancerIds(prev =>
      prev.includes(freelancerId) ? prev.filter(i => i !== freelancerId) : [...prev, freelancerId]
    );
  };

  const filteredWorklogs = worklogs.filter(w => !excludedFreelancerIds.includes(w.freelancer_id));
  const displayedWorklogs = filteredWorklogs.slice((page - 1) * pageSize, page * pageSize);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="animate-spin h-8 w-8 text-primary" />
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center h-64 text-destructive">
      <AlertCircle className="h-8 w-8 mb-2" />
      <p>{error}</p>
      <button onClick={fetchWorklogs} className="mt-4 underline">Try Again</button>
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payment Dashboard</h1>
          <p className="text-muted-foreground">
            Review worklogs and process freelancer payments
          </p>
        </div>
        {!isReviewing && (
           <button 
             onClick={() => setIsReviewing(true)}
             disabled={selectedIds.length === 0}
             className="bg-primary text-primary-foreground px-4 py-2 rounded-md disabled:opacity-50"
           >
             Review Payments ({selectedIds.length})
           </button>
        )}
      </div>

      {!isReviewing ? (
        <>
          {/* Exclusive Filter Tabs as per AGENTS.md */}
          <div className="flex gap-4 border-b">
            <button 
              className={`pb-2 px-4 transition-all ${activeFilter === 'date' ? 'border-b-2 border-primary font-bold' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setActiveFilter(activeFilter === 'date' ? null : 'date')}
            >
              Date Range
            </button>
            <button 
              className={`pb-2 px-4 transition-all ${activeFilter === 'freelancer' ? 'border-b-2 border-primary font-bold' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setActiveFilter(activeFilter === 'freelancer' ? null : 'freelancer')}
            >
              Exclusions
            </button>
          </div>

          {activeFilter === 'date' && (
            <div className="p-4 bg-muted/50 rounded-md flex gap-4 items-end animate-in fade-in slide-in-from-top-2">
              <div className="relative">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1">Start Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <input 
                    type="date" 
                    value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)}
                    className="bg-background border rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all w-48 appearance-none cursor-pointer"
                  />
                </div>
              </div>
              <div className="relative">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1">End Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <input 
                    type="date" 
                    value={endDate} 
                    onChange={(e) => setEndDate(e.target.value)}
                    className="bg-background border rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all w-48 appearance-none cursor-pointer"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => fetchWorklogs()} 
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity mb-0.5"
                >
                  <Search className="h-4 w-4" /> Filter
                </button>
                <button 
                  onClick={() => {setStartDate(""); setEndDate(""); fetchWorklogs();}} 
                  className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 mb-0.5"
                >
                  <X className="h-3 w-3" /> Clear
                </button>
              </div>
            </div>
          )}

          {activeFilter === 'freelancer' && (
            <div className="p-4 bg-muted/50 rounded-md animate-in fade-in slide-in-from-top-2">
              <h3 className="font-semibold mb-2">Exclude Freelancers</h3>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set(worklogs.map(w => w.freelancer_id))).map(fid => {
                  const name = worklogs.find(w => w.freelancer_id === fid)?.freelancer_name;
                  const isExcluded = excludedFreelancerIds.includes(fid);
                  return (
                    <button 
                      key={fid}
                      onClick={() => toggleFreelancerExclusion(fid)}
                      className={`px-3 py-1 rounded-full text-sm border transition-colors ${isExcluded ? 'bg-destructive/10 text-destructive border-destructive' : 'bg-background hover:bg-muted'}`}
                    >
                      {name} {isExcluded ? '(Excluded)' : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="border rounded-md overflow-hidden bg-background">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="p-4 text-left w-10">
                    <input 
                      type="checkbox" 
                      className="rounded border-gray-300"
                      checked={selectedIds.length === worklogs.filter(w => w.status === "pending").length && worklogs.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedIds(worklogs.filter(w => w.status === "pending").map(w => w.id));
                        else setSelectedIds([]);
                      }}
                    />
                  </th>
                  <th className="p-4 text-left">Task</th>
                  <th className="p-4 text-left">Freelancer</th>
                  <th className="p-4 text-right">Earnings</th>
                  <th className="p-4 text-center">Entries</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedWorklogs.length > 0 ? displayedWorklogs.map((wl) => (
                  <tr key={wl.id} className="border-t hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <input 
                        type="checkbox" 
                        className="rounded border-gray-300"
                        checked={selectedIds.includes(wl.id)}
                        onChange={() => toggleWorklogSelection(wl.id)}
                        disabled={wl.status === 'paid'}
                      />
                    </td>
                    <td className="p-4 font-medium">{wl.task_title}</td>
                    <td className="p-4">{wl.freelancer_name}</td>
                    <td className="p-4 text-right font-semibold">${wl.earnings.toFixed(2)}</td>
                    <td className="p-4 text-center">{wl.entries_count}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${wl.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                        {wl.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => {setDetailedWorklog(wl); fetchDetails(wl.id);}}
                        className="p-1 hover:bg-muted rounded transition-colors"
                        aria-label="View details"
                      >
                        <Eye className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted-foreground italic">
                      No worklogs found for the selected criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Client-side Pagination as per AGENTS.md */}
          <div className="flex items-center justify-between mt-4">
            <p className="text-xs text-muted-foreground">
              Showing {filteredWorklogs.length === 0 ? 0 : (page-1)*pageSize + 1} to {Math.min(filteredWorklogs.length, page*pageSize)} of {filteredWorklogs.length} worklogs
            </p>
            <div className="flex gap-2">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 text-xs border rounded-md disabled:opacity-50 hover:bg-muted transition-colors"
              >
                Previous
              </button>
              <button 
                onClick={() => setPage(p => p + 1)}
                disabled={page * pageSize >= filteredWorklogs.length}
                className="px-3 py-1 text-xs border rounded-md disabled:opacity-50 hover:bg-muted transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
          <button 
            onClick={() => setIsReviewing(false)}
            className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4 mr-1" /> Back to selection
          </button>

          <div className="bg-card p-8 rounded-xl border shadow-sm">
            <h2 className="text-xl font-bold mb-6">Confirm Payment Batch</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="p-6 bg-muted/20 rounded-lg border border-border/50">
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">Selected Worklogs</p>
                <p className="text-3xl font-black">{selectedIds.length}</p>
              </div>
              <div className="p-6 bg-muted/20 rounded-lg border border-border/50">
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">Freelancers to Pay</p>
                <p className="text-3xl font-black">
                  {new Set(worklogs.filter(w => selectedIds.includes(w.id)).map(w => w.freelancer_id)).size}
                </p>
              </div>
              <div className="p-6 bg-primary/10 rounded-lg border border-primary/20">
                <p className="text-xs uppercase tracking-wider text-primary font-semibold mb-1">Total Batch Amount</p>
                <p className="text-3xl font-black text-primary">
                  ${worklogs.filter(w => selectedIds.includes(w.id)).reduce((acc, w) => acc + w.earnings, 0).toFixed(2)}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 border rounded-lg p-6 bg-muted/10 mb-8">
              <h3 className="font-bold text-sm">Review Selection</h3>
              <div className="space-y-2">
                 {worklogs.filter(w => selectedIds.includes(w.id)).map(w => (
                   <div key={w.id} className="flex justify-between text-sm py-1 border-b border-border/30 last:border-0">
                     <span>{w.task_title} ({w.freelancer_name})</span>
                     <span className="font-mono">${w.earnings.toFixed(2)}</span>
                   </div>
                 ))}
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <button 
                onClick={() => setIsReviewing(false)}
                className="px-6 py-2.5 border rounded-lg hover:bg-muted transition-colors font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={handleProcessPayment}
                className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg flex items-center shadow-lg shadow-primary/20 hover:opacity-90 transition-all font-bold"
              >
                <Check className="h-5 w-5 mr-2" /> Complete Payment Processing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal - Full UTC Datetime display as per AGENTS.md */}
      {detailedWorklog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-background rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden border">
            <div className="p-8 border-b flex items-center justify-between bg-muted/10">
              <div>
                <h2 className="text-2xl font-black">{detailedWorklog.task_title}</h2>
                <p className="text-sm text-muted-foreground font-medium">Worklog details for {detailedWorklog.freelancer_name}</p>
              </div>
              <button onClick={() => setDetailedWorklog(null)} className="p-2 hover:bg-muted rounded-full transition-colors">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-8">
              {entriesLoading ? (
                <div className="flex flex-col items-center justify-center h-64 gap-4">
                  <Loader2 className="animate-spin h-10 w-10 text-primary" />
                  <p className="text-sm text-muted-foreground animate-pulse">Loading time entries...</p>
                </div>
              ) : (
                <div className="space-y-4">
                   <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-muted-foreground border-b uppercase text-[10px] tracking-widest font-bold">
                        <th className="pb-4">UTC Timestamp</th>
                        <th className="pb-4">Description</th>
                        <th className="pb-4 text-right">Hours</th>
                        <th className="pb-4 text-right">Rate</th>
                        <th className="pb-4 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailedEntries.map((entry: any) => (
                        <tr key={entry.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                          <td className="py-4 text-[10px] font-mono text-muted-foreground whitespace-nowrap">{entry.date}</td>
                          <td className="py-4 font-medium">{entry.description}</td>
                          <td className="py-4 text-right font-mono">{entry.hours.toFixed(1)}</td>
                          <td className="py-4 text-right font-mono">${entry.rate.toFixed(2)}</td>
                          <td className="py-4 text-right font-mono font-bold">${(entry.hours * entry.rate).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="p-8 border-t bg-muted/30 flex justify-between items-center">
              <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Total Earnings</span>
              <span className="text-3xl font-black text-primary">${detailedWorklog.earnings.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
