// import { useState } from "react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
// import { Users, Trash2, Award, TrendingUp, Trash, UserX, Eye, UsersIcon } from "lucide-react";

// type AdminDashboardProps = {
//   user: any; // later replace 'any' with your real type
// };

// const AdminDashboard = ({ user }: AdminDashboardProps) => {
//   return (
//     <div style={{ padding: "20px" }}>
//       <h1>Admin Dashboard</h1>
//       <p>Welcome, {user?.name || "Admin"}!</p>
//       <p>This is your admin panel.</p>
//     </div>
//   );
// };

// export default AdminDashboard;




// interface User {
//   id: string;
//   name: string;
//   email: string;
//   role: 'user' | 'collector' | 'admin';
//   joinedAt: string;
//   reportsCount: number;
//   totalPoints: number;
// }

// interface WasteReport {
//   id: string;
//   description: string;
//   location: string;
//   status: 'pending' | 'verified' | 'collected';
//   reportedBy: string;
//   createdAt: string;
// }

// interface AdminDashboardProps {
//   user: {
//     name: string;
//     email: string;
//     role: string;
//   };
// }

// export const AdminDashboard = ({ user }: AdminDashboardProps) => {
//   const [users, setUsers] = useState<User[]>([
//     {
//       id: "1",
//       name: "John Doe",
//       email: "john@example.com",
//       role: "user",
//       joinedAt: "2024-01-10",
//       reportsCount: 5,
//       totalPoints: 50
//     },
//     {
//       id: "2",
//       name: "Jane Smith",
//       email: "jane@example.com",
//       role: "collector",
//       joinedAt: "2024-01-05",
//       reportsCount: 0,
//       totalPoints: 0
//     },
//     {
//       id: "3",
//       name: "Mike Johnson",
//       email: "mike@example.com",
//       role: "user",
//       joinedAt: "2024-01-20",
//       reportsCount: 3,
//       totalPoints: 30
//     }
//   ]);

//   const [reports, setReports] = useState<WasteReport[]>([
//     {
//       id: "1",
//       description: "Plastic bottles scattered in park",
//       location: "Central Park, Downtown",
//       status: "collected",
//       reportedBy: "John Doe",
//       createdAt: "2024-01-15"
//     },
//     {
//       id: "2",
//       description: "Overflowing garbage bin",
//       location: "Main Street, Block 5",
//       status: "verified",
//       reportedBy: "Jane Smith",
//       createdAt: "2024-01-20"
//     },
//     {
//       id: "3",
//       description: "Illegal dumping site",
//       location: "Industrial Area, Sector 12",
//       status: "pending",
//       reportedBy: "Mike Johnson",
//       createdAt: "2024-01-22"
//     }
//   ]);

//   const totalUsers = users.length;
//   const totalReports = reports.length;
//   const collectedWaste = reports.filter(r => r.status === 'collected').length;
//   const totalPoints = users.reduce((sum, user) => sum + user.totalPoints, 0);

//   const deleteUser = (userId: string) => {
//     setUsers(users.filter(u => u.id !== userId));
//   };

//   const deleteReport = (reportId: string) => {
//     setReports(reports.filter(r => r.id !== reportId));
//   };

//   const getRoleBadgeColor = (role: string) => {
//     switch (role) {
//       case 'admin': return 'destructive';
//       case 'collector': return 'default';
//       case 'user': return 'secondary';
//       default: return 'secondary';
//     }
//   };

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case 'pending': return 'warning';
//       case 'verified': return 'default';
//       case 'collected': return 'success';
//       default: return 'secondary';
//     }
//   };

//   return (
//     <div className="container mx-auto py-6 space-y-6">
//       {/* Welcome Header */}
//       <div>
//         <h1 className="text-3xl font-bold">Admin Dashboard</h1>
//         <p className="text-muted-foreground">Manage users, reports, and system statistics</p>
//       </div>

//       {/* Stats Cards */}
//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Total Users</CardTitle>
//             <Users className="h-4 w-4 text-primary" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold text-primary">{totalUsers}</div>
//             <p className="text-xs text-muted-foreground">
//               Registered users
//             </p>
//           </CardContent>
//         </Card>
        
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
//             <Trash2 className="h-4 w-4 text-muted-foreground" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold">{totalReports}</div>
//             <p className="text-xs text-muted-foreground">
//               Waste reports submitted
//             </p>
//           </CardContent>
//         </Card>
        
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Collected Waste</CardTitle>
//             <TrendingUp className="h-4 w-4 text-success" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold text-success">{collectedWaste}</div>
//             <p className="text-xs text-muted-foreground">
//               Successfully collected
//             </p>
//           </CardContent>
//         </Card>
        
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Total Points</CardTitle>
//             <Award className="h-4 w-4 text-primary" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold text-primary">{totalPoints}</div>
//             <p className="text-xs text-muted-foreground">
//               Points awarded
//             </p>
//           </CardContent>
//         </Card>
//       </div>

//       {/* Management Tabs */}
//       <Tabs defaultValue="users" className="w-full">
//         <TabsList className="grid w-full grid-cols-2">
//           <TabsTrigger value="users">User Management</TabsTrigger>
//           <TabsTrigger value="reports">Report Management</TabsTrigger>
//         </TabsList>
        
//         <TabsContent value="users" className="space-y-4">
//           <Card>
//             <CardHeader>
//               <CardTitle>Registered Users</CardTitle>
//             </CardHeader>
//             <CardContent>
//               <Table>
//                 <TableHeader>
//                   <TableRow>
//                     <TableHead>Name</TableHead>
//                     <TableHead>Email</TableHead>
//                     <TableHead>Role</TableHead>
//                     <TableHead>Reports</TableHead>
//                     <TableHead>Points</TableHead>
//                     <TableHead>Joined</TableHead>
//                     <TableHead>Actions</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {users.map((user) => (
//                     <TableRow key={user.id}>
//                       <TableCell className="font-medium">{user.name}</TableCell>
//                       <TableCell>{user.email}</TableCell>
//                       <TableCell>
//                         <Badge variant={getRoleBadgeColor(user.role) as any}>
//                           {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
//                         </Badge>
//                       </TableCell>
//                       <TableCell>{user.reportsCount}</TableCell>
//                       <TableCell>{user.totalPoints}</TableCell>
//                       <TableCell>{new Date(user.joinedAt).toLocaleDateString()}</TableCell>
//                       <TableCell>
//                         <div className="flex gap-2">
//                           <Button size="sm" variant="outline">
//                             <Eye className="h-3 w-3" />
//                           </Button>
//                           <AlertDialog>
//                             <AlertDialogTrigger asChild>
//                               <Button size="sm" variant="destructive">
//                                 <UserX className="h-3 w-3" />
//                               </Button>
//                             </AlertDialogTrigger>
//                             <AlertDialogContent>
//                               <AlertDialogHeader>
//                                 <AlertDialogTitle>Delete User</AlertDialogTitle>
//                                 <AlertDialogDescription>
//                                   Are you sure you want to delete {user.name}? This action cannot be undone.
//                                 </AlertDialogDescription>
//                               </AlertDialogHeader>
//                               <AlertDialogFooter>
//                                 <AlertDialogCancel>Cancel</AlertDialogCancel>
//                                 <AlertDialogAction onClick={() => deleteUser(user.id)}>
//                                   Delete
//                                 </AlertDialogAction>
//                               </AlertDialogFooter>
//                             </AlertDialogContent>
//                           </AlertDialog>
//                         </div>
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </CardContent>
//           </Card>
//         </TabsContent>
        
//         <TabsContent value="reports" className="space-y-4">
//           <Card>
//             <CardHeader>
//               <CardTitle>Waste Reports</CardTitle>
//             </CardHeader>
//             <CardContent>
//               <Table>
//                 <TableHeader>
//                   <TableRow>
//                     <TableHead>Description</TableHead>
//                     <TableHead>Location</TableHead>
//                     <TableHead>Status</TableHead>
//                     <TableHead>Reported By</TableHead>
//                     <TableHead>Date</TableHead>
//                     <TableHead>Actions</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {reports.map((report) => (
//                     <TableRow key={report.id}>
//                       <TableCell className="font-medium">{report.description}</TableCell>
//                       <TableCell>{report.location}</TableCell>
//                       <TableCell>
//                         <Badge variant={getStatusColor(report.status) as any}>
//                           {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
//                         </Badge>
//                       </TableCell>
//                       <TableCell>{report.reportedBy}</TableCell>
//                       <TableCell>{new Date(report.createdAt).toLocaleDateString()}</TableCell>
//                       <TableCell>
//                         <div className="flex gap-2">
//                           <Button size="sm" variant="outline">
//                             <Eye className="h-3 w-3" />
//                           </Button>
//                           <AlertDialog>
//                             <AlertDialogTrigger asChild>
//                               <Button size="sm" variant="destructive">
//                                 <Trash className="h-3 w-3" />
//                               </Button>
//                             </AlertDialogTrigger>
//                             <AlertDialogContent>
//                               <AlertDialogHeader>
//                                 <AlertDialogTitle>Delete Report</AlertDialogTitle>
//                                 <AlertDialogDescription>
//                                   Are you sure you want to delete this waste report? This action cannot be undone.
//                                 </AlertDialogDescription>
//                               </AlertDialogHeader>
//                               <AlertDialogFooter>
//                                 <AlertDialogCancel>Cancel</AlertDialogCancel>
//                                 <AlertDialogAction onClick={() => deleteReport(report.id)}>
//                                   Delete
//                                 </AlertDialogAction>
//                               </AlertDialogFooter>
//                             </AlertDialogContent>
//                           </AlertDialog>
//                         </div>
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </CardContent>
//           </Card>
//         </TabsContent>
//       </Tabs>
//     </div>
//   );
// };































import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import {
  Users as UsersIcon, // 👈 renamed here
  Trash2,
  Award,
  TrendingUp,
  Trash,
  UserX,
  Eye
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'collector' | 'admin';
  joinedAt: string;
  reportsCount: number;
  totalPoints: number;
}

interface WasteReport {
  id: string;
  description: string;
  location: string;
  status: 'pending' | 'verified' | 'collected';
  reportedBy: string;
  createdAt: string;
}

interface AdminDashboardProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
}

export const AdminDashboard = ({ user }: AdminDashboardProps) => {
  const [users, setUsers] = useState<User[]>([
    {
      id: "1",
      name: "John Doe",
      email: "john@example.com",
      role: "user",
      joinedAt: "2024-01-10",
      reportsCount: 5,
      totalPoints: 50
    },
    {
      id: "2",
      name: "Jane Smith",
      email: "jane@example.com",
      role: "collector",
      joinedAt: "2024-01-05",
      reportsCount: 0,
      totalPoints: 0
    },
    {
      id: "3",
      name: "Mike Johnson",
      email: "mike@example.com",
      role: "user",
      joinedAt: "2024-01-20",
      reportsCount: 3,
      totalPoints: 30
    }
  ]);

  const [reports, setReports] = useState<WasteReport[]>([
    {
      id: "1",
      description: "Plastic bottles scattered in park",
      location: "Central Park, Downtown",
      status: "collected",
      reportedBy: "John Doe",
      createdAt: "2024-01-15"
    },
    {
      id: "2",
      description: "Overflowing garbage bin",
      location: "Main Street, Block 5",
      status: "verified",
      reportedBy: "Jane Smith",
      createdAt: "2024-01-20"
    },
    {
      id: "3",
      description: "Illegal dumping site",
      location: "Industrial Area, Sector 12",
      status: "pending",
      reportedBy: "Mike Johnson",
      createdAt: "2024-01-22"
    }
  ]);

  const totalUsers = users.length;
  const totalReports = reports.length;
  const collectedWaste = reports.filter(r => r.status === 'collected').length;
  const totalPoints = users.reduce((sum, user) => sum + user.totalPoints, 0);

  const deleteUser = (userId: string) => {
    setUsers(users.filter(u => u.id !== userId));
  };

  const deleteReport = (reportId: string) => {
    setReports(reports.filter(r => r.id !== reportId));
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'destructive';
      case 'collector': return 'default';
      case 'user': return 'secondary';
      default: return 'secondary';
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

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage users, reports, and system statistics</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <UsersIcon className="h-4 w-4 text-primary" /> {/* 👈 changed here */}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">Registered users</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
            <Trash2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReports}</div>
            <p className="text-xs text-muted-foreground">Waste reports submitted</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collected Waste</CardTitle>
            <TrendingUp className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{collectedWaste}</div>
            <p className="text-xs text-muted-foreground">Successfully collected</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Points</CardTitle>
            <Award className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{totalPoints}</div>
            <p className="text-xs text-muted-foreground">Points awarded</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for User & Report Management */}
      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="reports">Report Management</TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Registered Users</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Reports</TableHead>
                    <TableHead>Points</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant={getRoleBadgeColor(user.role) as any}>
                          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>{user.reportsCount}</TableCell>
                      <TableCell>{user.totalPoints}</TableCell>
                      <TableCell>{new Date(user.joinedAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            <Eye className="h-3 w-3" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="destructive">
                                <UserX className="h-3 w-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete User</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete {user.name}? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deleteUser(user.id)}>
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Waste Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Reported By</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">{report.description}</TableCell>
                      <TableCell>{report.location}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(report.status) as any}>
                          {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>{report.reportedBy}</TableCell>
                      <TableCell>{new Date(report.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            <Eye className="h-3 w-3" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="destructive">
                                <Trash className="h-3 w-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Report</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete this waste report? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deleteReport(report.id)}>
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
