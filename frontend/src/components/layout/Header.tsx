import { Button } from "@/components/ui/button";
import { Recycle, Menu, User } from "lucide-react";
import { useState } from "react";

interface HeaderProps {
  currentUser?: {
    name: string;
    role: 'user' | 'collector' | 'admin';
  };
  onAuthClick: () => void;
}

export const Header = ({ currentUser, onAuthClick }: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 w-full border-b border-border/40">
      <div className="container flex h-16 max-w-screen-2xl items-center">
        <div className="flex items-center space-x-2">
          <Recycle className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            EcoWaste
          </span>
        </div>
        
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <nav className="hidden md:flex items-center space-x-6 text-sm">
            <a href="#features" className="text-muted-foreground hover:text-primary transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="text-muted-foreground hover:text-primary transition-colors">
              How it Works
            </a>
            <a href="#about" className="text-muted-foreground hover:text-primary transition-colors">
              About
            </a>
          </nav>
          
          <div className="flex items-center space-x-2">
            {currentUser ? (
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1 px-3 py-1 rounded-full bg-accent text-accent-foreground text-sm">
                  <User className="h-4 w-4" />
                  <span>{currentUser.name}</span>
                  <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                    {currentUser.role}
                  </span>
                </div>
              </div>
            ) : (
              <Button onClick={onAuthClick} variant="default" size="sm">
                Get Started
              </Button>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
      
      {isMenuOpen && (
        <div className="border-t md:hidden">
          <nav className="container py-4 space-y-2">
            <a href="#features" className="block py-2 text-muted-foreground hover:text-primary">
              Features
            </a>
            <a href="#how-it-works" className="block py-2 text-muted-foreground hover:text-primary">
              How it Works
            </a>
            <a href="#about" className="block py-2 text-muted-foreground hover:text-primary">
              About
            </a>
          </nav>
        </div>
      )}
    </header>
  );
};