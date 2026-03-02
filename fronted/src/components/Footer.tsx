import { Link } from "react-router-dom";
import { Briefcase } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-hero">
                <Briefcase className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-display text-lg font-bold">Job Basket</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              AI-powered government job recommendations tailored to your profile.
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold">Quick Links</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/explore" className="hover:text-foreground transition-colors">Explore Jobs</Link>
              <Link to="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
              <Link to="/saved" className="hover:text-foreground transition-colors">Saved Jobs</Link>
            </div>
          </div>
          
          {/* Support */}
<div>
  <h4 className="mb-3 text-sm font-semibold">Support</h4>
  <div className="flex flex-col gap-2 text-sm text-muted-foreground">
    <Link 
      to="/privacy-policy" 
      className="hover:text-foreground transition-colors"
    >
      Privacy Policy
    </Link>

    <Link 
      to="/help-center" 
      className="hover:text-foreground transition-colors"
    >
      Help Center
    </Link>

    <Link 
      to="/contact" 
      className="hover:text-foreground transition-colors"
    >
      Contact Us
    </Link>
    <Link 
  to="/terms"
  className="hover:text-foreground transition-colors"
>
  Terms & Conditions
</Link>
  </div>
</div>
        </div>
        <div className="mt-8 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          © 2026 Job Basket. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

