import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Trash2, CheckCircle2, Clock, Camera, Award, User, Calendar } from "lucide-react";
import { wasteReportAPI, type WasteReport } from "@/lib/api";

interface CollectorDashboardProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
}

export const CollectorDashboard = ({ user }: CollectorDashboardProps) => {
  const [reports, setReports] = useState<WasteReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [wasteTypeFilter, setWasteTypeFilter] = useState<string>("all");
  const [actionBusy, setActionBusy] = useState<string | null>(null);

  // Fetch all reports from API
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const response = await wasteReportAPI.getAll({ 
          limit: 100,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          wasteType: wasteTypeFilter !== 'all' ? wasteTypeFilter : undefined,
        });
        if (response.success) {
          // Backend returns { success, data: WasteReport[], pagination }.
          // But some clients may return { success, data: { data: WasteReport[], pagination } }.
          const payload: any = response.data as any;
          const list: WasteReport[] | undefined = Array.isArray(payload)
            ? payload
            : (payload && Array.isArray(payload.data) ? payload.data : undefined);
          if (list) {
            setReports(list);
          } else {
            console.warn('Unexpected getAll response shape:', response);
            setReports([]);
          }
        } else {
          setError(response.error || 'Failed to fetch reports');
        }
      } catch (err) {
        setError('Error loading reports');
        console.error('Error fetching reports:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [statusFilter, wasteTypeFilter]);

  const handleVerify = async (reportId: string) => {
    setActionBusy(reportId + ':verify');
    const prev = reports;
    setReports(prev.map(r => r._id === reportId ? { ...r, status: 'verified' } : r));
    const res = await wasteReportAPI.verify(reportId);
    if (!res.success) {
      // revert on failure
      setReports(prev);
    }
    setActionBusy(null);
  };

  const handleMarkCollected = async (reportId: string) => {
    setActionBusy(reportId + ':collect');
    const prev = reports;
    setReports(prev.map(r => r._id === reportId ? { ...r, status: 'collected' } : r));
    const res = await wasteReportAPI.updateStatus([reportId], 'collected');
    if (!res.success) {
      // revert on failure
      setReports(prev);
    }
    setActionBusy(null);
  };

  const pendingReports = reports.filter(r => r.status === 'pending').length;
  const verifiedReports = reports.filter(r => r.status === 'verified').length;
  const collectedReports = reports.filter(r => r.status === 'collected').length;
  const totalCollected = collectedReports;

  const updateReportStatus = (reportId: string, newStatus: 'verified' | 'collected') => {
    setReports(reports.map(report => {
      if (report._id === reportId) {
        const updatedReport = { ...report, status: newStatus };
        return updatedReport;
      }
      return report;
    }));
  };

  const formatLocation = (report: WasteReport) => {
    if (report.location?.coordinates) {
      const [lng, lat] = report.location.coordinates;
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
    return 'Location not available';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'verified': return <CheckCircle2 className="h-4 w-4" />;
      case 'collected': return <Award className="h-4 w-4" />;
      default: return <Trash2 className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'verified': return 'default';
      case 'collected': return 'success';
      default: return 'secondary';
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <div className="text-center">Loading reports...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <div className="text-center text-red-500">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold">Collector Dashboard</h1>
        <p className="text-muted-foreground">Verify and collect reported waste to keep communities clean</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label className="text-sm text-muted-foreground">Status</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="collected">Collected</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Waste type</label>
            <Select value={wasteTypeFilter} onValueChange={setWasteTypeFilter}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Waste type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="general">General</SelectItem>
                <SelectItem value="plastic">Plastic</SelectItem>
                <SelectItem value="organic">Organic</SelectItem>
                <SelectItem value="metal">Metal</SelectItem>
                <SelectItem value="glass">Glass</SelectItem>
                <SelectItem value="e-waste">E-waste</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
            <Trash2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{reports.length}</div>
            <p className="text-xs text-muted-foreground">
              All submitted reports
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{pendingReports}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting verification
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Verified</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{verifiedReports}</div>
            <p className="text-xs text-muted-foreground">
              Ready for collection
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collected</CardTitle>
            <Award className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{collectedReports}</div>
            <p className="text-xs text-muted-foreground">
              Collections completed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Reports Management */}
      <Card>
        <CardHeader>
          <CardTitle>Waste Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="pending" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="pending">Pending ({pendingReports})</TabsTrigger>
              <TabsTrigger value="verified">Verified ({verifiedReports})</TabsTrigger>
              <TabsTrigger value="all">All Reports ({reports.length})</TabsTrigger>
            </TabsList>
            
            <TabsContent value="pending" className="space-y-4">
              {reports.filter(r => r.status === 'pending').map((report) => (
                <Card key={report._id}>
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                      <div className="flex gap-3 flex-1 w-full">
                        <div className="w-20 h-20 bg-muted rounded-lg overflow-hidden">
                          {report.imageUrl ? (
                            <img 
                              src={`http://localhost:4000${report.imageUrl}`} 
                              alt="Waste report" 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Camera className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-medium">{report.description}</p>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground mb-1">
                                <span className="font-medium">Type:</span>
                                <Badge variant="outline" className="text-xs">
                                  {report.wasteType}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <MapPin className="h-3 w-3" />
                                {formatLocation(report)}
                              </div>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <User className="h-3 w-3" />
                                {report.reporter?.name || 'Unknown'}{report.reporter?.email ? ` (${report.reporter.email})` : ''}
                              </div>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Calendar className="h-3 w-3" />
                                {report.createdAt ? new Date(report.createdAt).toLocaleString() : '—'}
                              </div>
                            </div>
                            <Badge variant={getStatusColor(report.status) as any} className="flex items-center gap-1">
                              {getStatusIcon(report.status)}
                              {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                            </Badge>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            <Button 
                              size="sm" 
                              onClick={() => handleVerify(report._id)}
                              disabled={actionBusy === report._id + ':verify'}
                              className="flex items-center gap-1"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Verify
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleMarkCollected(report._id)}
                              disabled={actionBusy === report._id + ':collect'}
                              className="flex items-center gap-1"
                            >
                              <Award className="h-3 w-3" />
                              Mark Collected
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {reports.filter(r => r.status === 'pending').length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No pending reports to review
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="verified" className="space-y-4">
              {reports.filter(r => r.status === 'verified').map((report) => (
                <Card key={report._id}>
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                      <div className="flex gap-3 flex-1 w-full">
                        <div className="w-20 h-20 bg-muted rounded-lg overflow-hidden">
                          {report.imageUrl ? (
                            <img 
                              src={`http://localhost:4000${report.imageUrl}`} 
                              alt="Waste report" 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Camera className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-medium">{report.description}</p>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground mb-1">
                                <span className="font-medium">Type:</span>
                                <Badge variant="outline" className="text-xs">
                                  {report.wasteType}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <MapPin className="h-3 w-3" />
                                {formatLocation(report)}
                              </div>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <User className="h-3 w-3" />
                                {report.reporter?.name || 'Unknown'}
                              </div>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Calendar className="h-3 w-3" />
                                {report.createdAt ? new Date(report.createdAt).toLocaleString() : '—'}
                              </div>
                            </div>
                            <Badge variant="default" className="flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              Verified
                            </Badge>
                          </div>
                          <Button 
                            size="sm"
                            onClick={() => handleMarkCollected(report._id)}
                            disabled={actionBusy === report._id + ':collect'}
                            className="flex items-center gap-1"
                          >
                            <Award className="h-3 w-3" />
                            Mark as Collected
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {reports.filter(r => r.status === 'verified').length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No verified reports ready for collection
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="all" className="space-y-4">
              {reports.map((report) => (
                <Card key={report._id}>
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                      <div className="flex gap-3 flex-1 w-full">
                        <div className="w-16 h-16 bg-muted rounded-lg overflow-hidden">
                          {report.imageUrl ? (
                            <img 
                              src={`http://localhost:4000${report.imageUrl}`} 
                              alt="Waste report" 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Camera className="h-6 w-6 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="space-y-1">
                          <p className="font-medium">{report.description}</p>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground mb-1">
                            <span className="font-medium">Type:</span>
                            <Badge variant="outline" className="text-xs">
                              {report.wasteType}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {formatLocation(report)}
                          </div>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <User className="h-3 w-3" />
                            {report.reporter?.name || 'Unknown'}
                          </div>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {report.createdAt ? new Date(report.createdAt).toLocaleString() : '—'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-2 sm:mt-0">
                        <Badge variant={getStatusColor(report.status) as any} className="flex items-center gap-1">
                          {getStatusIcon(report.status)}
                          {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {reports.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No reports found
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};