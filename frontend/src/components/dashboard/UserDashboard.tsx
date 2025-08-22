import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, MapPin, Award, Trash2, Camera, Clock, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { WasteReportDialog } from "./WasteReportDialog";
import { wasteReportAPI, handleApiError, type WasteReport } from "@/lib/api";

interface UserDashboardProps {
  user?: {
    name: string;
    email: string;
    role: string;
  };
}

export const UserDashboard = ({ user: propUser }: UserDashboardProps) => {
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [reports, setReports] = useState<WasteReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string>("");

  // Get user info from props or localStorage
  const user = propUser || {
    name: localStorage.getItem('userName') || 'User',
    email: localStorage.getItem('userEmail') || '',
    role: localStorage.getItem('userRole') || 'user'
  };

  // Calculate statistics from reports
  const totalReports = reports.length;
  const totalPoints = reports.reduce((sum, report) => {
    // Assuming points are awarded when status is 'collected'
    return sum + (report.status === 'collected' ? 10 : 0);
  }, 0);
  const collectedReports = reports.filter(r => r.status === 'collected').length;
  const pendingReports = reports.filter(r => r.status === 'pending').length;
  const verifiedReports = reports.filter(r => r.status === 'verified').length;

  // Fetch user's reports from API
  const fetchReports = async (showLoader = true) => {
    if (showLoader) setIsLoading(true);
    setError("");

    try {
      console.log("Fetching user reports...");
      const response = await wasteReportAPI.getMyReports(1, 50); // Get first 50 reports
      console.log("Full API Response:", JSON.stringify(response, null, 2));
      
      if (response.success && response.data) {
        console.log("Response data structure:", response.data);
        console.log("Reports array:", response.data);
        console.log("Number of reports:", response.data?.length || 0);
        // Fix: API returns reports array directly in response.data
        setReports(response.data || []);
      } else {
        console.error("API Error - Success:", response.success);
        console.error("API Error - Data:", response.data);
        console.error("API Error - Error:", response.error);
        const errorMessage = handleApiError(response);
        setError(errorMessage);
      }
    } catch (error) {
      console.error("Catch block - Error fetching reports:", error);
      setError("Failed to load reports. Please try again.");
    } finally {
      if (showLoader) setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Load reports on component mount
  useEffect(() => {
    fetchReports();
  }, []);

  const refreshReports = () => {
    setIsRefreshing(true);
    fetchReports(false);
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

  const handleNewReport = (newReport: WasteReport) => {
    // Add the new report to the beginning of the list
    setReports([newReport, ...reports]);
  };

  const formatLocation = (report: WasteReport) => {
    if (report.location && report.location.coordinates) {
      const [lng, lat] = report.location.coordinates;
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
    return "Location not available";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-6 flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading your dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Welcome, {user.name}!</h1>
          <p className="text-muted-foreground">Track your waste reports and environmental impact</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={refreshReports} 
            disabled={isRefreshing}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={() => setShowReportDialog(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Report Waste
          </Button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <Card className="border-destructive/50 bg-destructive/10">
          <CardContent className="p-4">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" onClick={() => fetchReports()} className="mt-2">
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Points</CardTitle>
            <Award className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{totalPoints}</div>
            <p className="text-xs text-muted-foreground">
              Earned from waste collection
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
            <Trash2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReports}</div>
            <p className="text-xs text-muted-foreground">
              Total waste reports
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collected</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{collectedReports}</div>
            <p className="text-xs text-muted-foreground">
              Successfully collected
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
      </div>

      {/* Reports List */}
      <Card>
        <CardHeader>
          <CardTitle>All Waste Reports</CardTitle>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <div className="text-center py-8">
              <Trash2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No reports found</h3>
              <p className="text-muted-foreground mb-4">
                No waste reports are available in the database
              </p>
              <Button onClick={() => setShowReportDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Report
              </Button>
            </div>
          ) : (
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="all">All ({totalReports})</TabsTrigger>
                <TabsTrigger value="pending">Pending ({pendingReports})</TabsTrigger>
                <TabsTrigger value="verified">Verified ({verifiedReports})</TabsTrigger>
                <TabsTrigger value="collected">Collected ({collectedReports})</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-4">
                {reports.map((report) => (
                  <Card key={report._id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex gap-3">
                          <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                            {report.imageUrl ? (
                              <img 
                                src={report.imageUrl} 
                                alt="Report" 
                                className="w-full h-full object-cover rounded-lg"
                              />
                            ) : (
                              <Camera className="h-6 w-6 text-muted-foreground" />
                            )}
                          </div>
                          <div className="space-y-1">
                            <p className="font-medium">{report.description}</p>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <MapPin className="h-3 w-3" />
                              {formatLocation(report)}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>Reported by: {report.reporter?.name || 'Unknown'}</span>
                              <span>•</span>
                              <span>Type: {report.wasteType}</span>
                              <span>•</span>
                              <span>Reported on {formatDate(report.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {report.status === 'collected' && (
                            <Badge variant="outline" className="text-primary">
                              +10 pts
                            </Badge>
                          )}
                          <Badge variant={getStatusColor(report.status) as any} className="flex items-center gap-1">
                            {getStatusIcon(report.status)}
                            {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              {/* Filtered tabs */}
              {['pending', 'verified', 'collected'].map((status) => (
                <TabsContent key={status} value={status} className="space-y-4">
                  {reports.filter(r => r.status === status).map((report) => (
                    <Card key={report._id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex gap-3">
                            <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                              {report.imageUrl ? (
                                <img 
                                  src={report.imageUrl} 
                                  alt="Report" 
                                  className="w-full h-full object-cover rounded-lg"
                                />
                              ) : (
                                <Camera className="h-6 w-6 text-muted-foreground" />
                              )}
                            </div>
                            <div className="space-y-1">
                              <p className="font-medium">{report.description}</p>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <MapPin className="h-3 w-3" />
                                {formatLocation(report)}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>Reported by: {report.reporter?.name || 'Unknown'}</span>
                                <span>•</span>
                                <span>Type: {report.wasteType}</span>
                                <span>•</span>
                                <span>Reported on {formatDate(report.createdAt)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {report.status === 'collected' && (
                              <Badge variant="outline" className="text-primary">
                                +10 pts
                              </Badge>
                            )}
                            <Badge variant={getStatusColor(report.status) as any} className="flex items-center gap-1">
                              {getStatusIcon(report.status)}
                              {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>
              ))}
            </Tabs>
          )}
        </CardContent>
      </Card>

      <WasteReportDialog 
        open={showReportDialog}
        onOpenChange={setShowReportDialog}
        onSubmit={handleNewReport}
      />
    </div>
  );
};
