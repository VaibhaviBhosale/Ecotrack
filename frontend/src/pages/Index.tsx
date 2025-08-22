import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Recycle, Leaf, Users, Award, ArrowRight, CheckCircle } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { UserDashboard } from "@/components/dashboard/UserDashboard";
import { CollectorDashboard } from "@/components/dashboard/CollectorDashboard";
import { AdminDashboard } from "@/components/dashboard/AdminDashboard";
import heroImage from "@/assets/hero-waste-management.jpg";

interface User {
  name: string;
  email: string;
  role: 'user' | 'collector' | 'admin';
}

const Index = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  const handleAuth = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  if (currentUser) {
    // Render appropriate dashboard based on user role
    switch (currentUser.role) {
      case 'user':
        return <UserDashboard user={currentUser} />;
      case 'collector':
        return <CollectorDashboard user={currentUser} />;
      case 'admin':
        return <AdminDashboard user={currentUser} />;
      default:
        return <UserDashboard user={currentUser} />;
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header currentUser={currentUser} onAuthClick={() => setShowAuthDialog(true)} />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-hero">
        <div className="absolute inset-0 bg-black/20" />
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-10"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="relative container mx-auto px-4 py-24 text-center text-white">
          <div className="max-w-4xl mx-auto space-y-6">
            <Badge variant="outline" className="text-white border-white/30 bg-white/10">
              Making Communities Cleaner Together
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              Transform Waste into
              <br />
              <span className="bg-gradient-to-r from-white to-green-200 bg-clip-text text-transparent">
                Rewards
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto">
              Report waste, earn points, and help create cleaner communities. Join thousands making a difference.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                size="lg" 
                className="bg-white text-primary hover:bg-white/90 shadow-large"
                onClick={() => setShowAuthDialog(true)}
              >
                Get Started Today
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-white text-white hover:bg-white hover:text-primary"
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Impact</h2>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Together, we're making a real difference in communities worldwide
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-4xl mx-auto text-center">
            <div>
              <div className="text-4xl font-bold mb-2">15,000+</div>
              <div className="opacity-90">Reports Submitted</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">12,500+</div>
              <div className="opacity-90">Waste Collected</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">5,000+</div>
              <div className="opacity-90">Active Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">200+</div>
              <div className="opacity-90">Communities</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How EcoWaste Works</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Simple steps to make a big environmental impact
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="text-center shadow-soft border-0">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Recycle className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Report Waste</h3>
                <p className="text-muted-foreground">
                  Spot waste in your community? Snap a photo, add location details, and submit a report in seconds.
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center shadow-soft border-0">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Community Action</h3>
                <p className="text-muted-foreground">
                  Local collectors verify reports and coordinate cleanup efforts to keep communities pristine.
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center shadow-soft border-0">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Award className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Earn Rewards</h3>
                <p className="text-muted-foreground">
                  Get points for every successful cleanup. Redeem rewards and track your environmental impact.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">Ready to Make a Difference?</h2>
            <p className="text-xl text-muted-foreground">
              Join thousands of environmental champions working together for cleaner communities.
            </p>
            <Button 
              size="lg" 
              className="shadow-medium"
              onClick={() => setShowAuthDialog(true)}
            >
              Start Reporting Waste
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      <AuthDialog 
        open={showAuthDialog}
        onOpenChange={setShowAuthDialog}
        onAuth={handleAuth}
      />
    </div>
  );
};

export default Index;
